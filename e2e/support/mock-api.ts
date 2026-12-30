import type { Page, Route } from '@playwright/test'
import { createDatabase, PIXEL, type Database } from './data'

export interface RecordedRequest {
  method: string
  path: string
  query: Record<string, string>
  body: any
  token: string | null
}

type Override = (request: RecordedRequest) => { status: number; body: unknown } | undefined
type Kind = 'clinical' | 'paraclinical'

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

export const createToken = (expiresInSeconds: number, roles = ['ROLE_ADMIN'], id = 'a') => {
  const now = Math.floor(Date.now() / 1000)
  return `${encode({ alg: 'none' })}.${encode({ user_id: '1', username: 'admin', roles, iat: now, exp: now + expiresInSeconds, id })}.sig`
}

const ok = (data: unknown = null) => ({ status: 200, body: { code: 0, message: 'OK', data } })
const fail = (status: number, code: number) => ({ status, body: { code, message: 'Error', data: null } })

const paginate = <T>(items: T[], query: Record<string, string>) => {
  const page = Number(query.page) || 1
  const size = Number(query.size) || items.length || 1
  const slice = items.slice((page - 1) * size, page * size)
  // The Go services serialise an empty slice as null.
  return ok({ items: slice.length ? slice : null, total: items.length, page, size, has_more: page * size < items.length })
}

export class MockApi {
  readonly db: Database = createDatabase()
  readonly requests: RecordedRequest[] = []
  readonly expiredTokens = new Set<string>()
  refreshedToken = createToken(3600, ['ROLE_ADMIN'], 'refreshed')
  private readonly overrides: Override[] = []
  private nextId = 1000

  async install(page: Page) {
    await page.route(/api\.test\//, route => this.handle(route))
    await page.route(/^https:\/\//, route => route.abort())
  }

  fail(method: string, path: RegExp, status = 500) {
    this.overrides.push(request =>
      request.method === method && path.test(request.path) ? fail(status, 11) : undefined
    )
  }

  sent(method: string, path: RegExp) {
    return this.requests.filter(request => request.method === method && path.test(request.path))
  }

  private async handle(route: Route) {
    const request = route.request()
    const url = new URL(request.url())
    const isJson = request.headers()['content-type']?.includes('application/json')
    const recorded: RecordedRequest = {
      method: request.method(),
      path: url.pathname.replace('/api/v1', ''),
      query: Object.fromEntries(url.searchParams),
      body: isJson && request.postData() ? request.postDataJSON() : null,
      token: request.headers().authorization?.replace('Bearer ', '') ?? null
    }
    this.requests.push(recorded)

    const response = this.respond(recorded)
    await route.fulfill({
      status: response.status,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify(response.body)
    })
  }

  private respond(request: RecordedRequest): { status: number; body: unknown } {
    for (const override of this.overrides) {
      const response = override(request)
      if (response) return response
    }
    const isPublic = ['/auth/login', '/auth/oauth2/google', '/auth/token/refresh'].includes(request.path)
    if (!isPublic) {
      if (!request.token) return fail(401, 8)
      if (this.expiredTokens.has(request.token)) return fail(401, 108)
    }
    return this.auth(request) ?? this.iam(request) ?? this.stats(request) ?? this.exams(request) ??
      this.categories(request) ?? this.results(request) ?? this.patients(request) ?? fail(404, 3)
  }

  private auth({ path, body }: RecordedRequest) {
    if (path === '/auth/login') {
      if (body.password !== 'secret123') return fail(401, 101)
      return ok({
        accessToken: createToken(3600, body.username === 'student' ? ['ROLE_USER'] : ['ROLE_ADMIN']),
        refreshToken: 'refresh-1',
        expiresIn: 3600,
        user: { userId: '1', username: body.username, fullName: 'Quản Trị', email: 'admin@example.test', roles: ['ROLE_ADMIN'] }
      })
    }
    if (path === '/auth/token/refresh') {
      return body.token === 'refresh-1'
        ? ok({ accessToken: this.refreshedToken, refreshToken: 'refresh-2', expiresIn: 3600 })
        : fail(401, 107)
    }
    if (path === '/auth/logout') return ok()
  }

  private iam({ method, path, query, body }: RecordedRequest) {
    if (path === '/iam/roles') return paginate(this.db.roles, query)
    if (path === '/iam/role-mapping') {
      const user = this.db.users.find(item => item.id === body.userId)!
      user.roles = this.db.roles.filter(role => body.roleIds.includes(role.id))
      return ok()
    }
    if (path === '/iam/users') {
      const term = (query.search ?? '').toLowerCase()
      const users = this.db.users.filter(user => user.fullname.toLowerCase().includes(term))
      if (query.sort_field === 'email' && query.sort_direction === 'desc') {
        users.sort((a, b) => b.email.localeCompare(a.email))
      }
      return paginate(users, query)
    }
    const id = path.match(/^\/iam\/users\/(\w+)/)?.[1]
    if (!id) return
    const user = this.db.users.find(item => item.id === id)
    if (!user) return fail(404, 12)
    if (method === 'PATCH') user.isActive = body.isActive
    return ok(user)
  }

  private stats({ path }: RecordedRequest) {
    const responses: Record<string, unknown> = {
      '/stats/all-user': { count: 120 },
      '/stats/new-user': { count: 7 },
      '/stats/online-user': { count: 4 },
      '/stats/exam-session/count-all-processing': { total: 3 },
      '/stats/exam-session/count-by-status': { items: this.db.examStats }
    }
    if (path in responses) return ok(responses[path])
  }

  private exams({ path, query }: RecordedRequest) {
    if (path === '/admin/exam-session') return paginate(this.db.exams, query)
    const id = path.match(/^\/admin\/exam-session\/(.+)$/)?.[1]
    if (!id) return
    return ok({
      ...this.db.exams.find(exam => exam.sessId === id),
      aiFeedback: '<p>Giao tiếp tốt</p><img src=x onerror="window.__xss = true">',
      selectionFeedback: 'Lựa chọn phù hợp'
    })
  }

  private categories({ method, path, query, body }: RecordedRequest) {
    const match = path.match(/^\/admin\/(clinical|paraclinical)-cates(?:\/(\d+))?$/)
    if (!match) return
    // The live services filter on a column that does not exist.
    if (query.search) return fail(500, 11)
    const list = this.db.categories[match[1] as Kind]
    const index = list.findIndex(item => item.id === Number(match[2]))
    if (method === 'GET') return paginate(list, query)
    if (method !== 'DELETE' && !body.nameVi) return fail(400, 1)
    if (method === 'POST') {
      list.unshift({ id: this.nextId++, createdAt: '2026-12-27T02:00:00Z', updatedAt: '2026-12-27T02:00:00Z', ...body })
    }
    if (method === 'PATCH') Object.assign(list[index], body)
    if (method === 'DELETE') list.splice(index, 1)
    return ok()
  }

  private results({ method, path, body }: RecordedRequest) {
    const match = path.match(/^\/admin\/(clinical-results|paraclinical-results|diff-diagnoses)(?:\/(\d+))?$/)
    if (!match) return
    const field = { 'clinical-results': 'clinicalResult', 'paraclinical-results': 'paraclinicalResult', 'diff-diagnoses': 'diffDiagnosis' }[match[1]]!
    const list: any[] = this.db.detail[field]
    const index = list.findIndex(item => item.id === Number(match[2]))
    if (method === 'POST') {
      if (match[1] !== 'diff-diagnoses' && !(body.clinicalCateId || body.paraClinicalCateId)) return fail(400, 1)
      list.push({ id: this.nextId++, ...body, paraclinicalCateId: body.paraClinicalCateId })
    }
    if (method === 'PATCH') Object.assign(list[index], body)
    if (method === 'DELETE') list.splice(index, 1)
    return ok()
  }

  private patients({ method, path, query, body }: RecordedRequest) {
    if (path === '/admin/images/upload') {
      return ok({ images: [{ id: this.nextId++, publicUrl: PIXEL, format: 'png' }] })
    }
    if (/^\/admin\/images\/\d+$/.test(path)) return ok()
    if (path === '/admin/patients') {
      if (method === 'POST') return ok({ patientId: 99 })
      const term = query.search ?? ''
      return paginate(this.db.cases.filter(item => item.name.includes(term) && Boolean(item.deletedAt) === (query.deleted === 'true')), query)
    }
    const match = path.match(/^\/admin\/patients\/(\w+)(?:\/([\w-]+))?$/)
    if (!match) return
    if (match[1] === '404') return fail(404, 12)
    const listed = this.db.cases.find(item => item.id === Number(match[1]))
    if (method === 'DELETE' || match[2] === 'restore') {
      const deleting = method === 'DELETE'
      if (!listed || Boolean(listed.deletedAt) === deleting) return fail(404, 3)
      Object.assign(listed, {
        deletedAt: deleting ? '2026-12-28T02:00:00Z' : undefined, status: 'HIDDEN', updatedBy: 'admin'
      })
      return ok()
    }
    if (match[2] === 'status') {
      listed!.status = body.status
    }
    if (path.endsWith('/access-code')) {
      if (!/^([a-z0-9]{6})?$/i.test(body.accessCode)) return fail(400, 1)
      listed!.accessCode = this.db.detail.accessCode = body.accessCode.toUpperCase()
      return ok()
    }
    if (match[2] === 'profile') Object.assign(this.db.detail, body, { status: 'HIDDEN', images: this.db.detail.images })
    return ok(method === 'GET' ? this.db.detail : null)
  }
}
