# CLAUDE.md

Guidance for Claude Code when working in this repository. `README.md` covers setup and environment variables.

## What this is

Admin portal (CMS) for AIDE, a virtual-patient simulator. Vue 3 `<script setup>`, TypeScript, Ant Design Vue 4, Pinia. It calls three Go services: user, patient and exam. Only `ROLE_ADMIN` gets in.

## Commands

```bash
npm run dev                  # talks to the LIVE APIs unless .env.development.local overrides them
npm run build                # vue-tsc, then vite build
npm run type-check
npm run test:e2e             # all Playwright tests
npm run test:e2e -- cases    # one spec file
npm run test:e2e -- -g "tên test"
```

npm only; do not add a yarn or pnpm lockfile. There is no linter.

## Layout

| Path | Contents |
|---|---|
| `src/api` | `http.ts` (axios client, token refresh, paging helpers) and one file per domain |
| `src/components/common`, `form` | Reusable pieces with no domain knowledge |
| `src/components/patient`, `exam`, `dashboard` | Domain pieces shared by views |
| `src/composables` | `usePagination`, `useCategories`, `useCaseDetail`, `useScreen`, `useResponsiveTable` |
| `src/constants/case.ts` | Labels and colours for status, language, gender; result kinds |
| `src/utils` | Session storage, dates, error messages, search, Excel export |
| `src/views` | One component per route, lazy loaded in `src/router` |
| `e2e` | Specs; `support/mock-api.ts` is the in-memory backend |

## Behaviour to keep

- **Auth.** A 401 with body code `108` triggers one shared refresh, then the request is retried once. Any other 401 ends the session. The refresh response has no `user`, so the stored one is kept.
- **HTML from users or the AI** goes through `RichTextContent` (DOMPurify). Never use `v-html` elsewhere.
- **Create and edit share fields** (`ProfileForm`, `ResultFields`, `DiffDiagnosisFields`, `DiagnosisFields`). Clinical and paraclinical results share one set of components, switched by `kind`.
- **Draft lists** use the draft's `key`, not the index, or images end up on the wrong item.
- **Saving one item in the edit page** must not reload the others; that would drop unsaved edits.
- **Dates** are shown and bounded in Vietnam time through `src/utils/date.ts`, never `toISOString()` for day boundaries.
- **Screen tiers** live in `useScreen` (992, 1200, 1440, 2560, 3840 px). It sets the Ant Design font size and `--font-size`; spacing is `--space` in `style.css`. Use these variables instead of fixed sizes.
- **Tables** get columns, scroll width and size from `useResponsiveTable`; every column needs `width` and `denseWidth`, and must fit from 992 px without sideways scrolling. Row buttons use `RowAction`, which shows only the icon below 1440 px.
- **Dark mode** colours live in `src/theme.ts` (Ant Design tokens) and `src/style.css` (variables); change both together and never hard-code a colour in a component. Text needs a contrast of at least 4.5, which `e2e/dark.spec.ts` checks. Filled buttons use a deeper blue than links. Quill has its own dark rules in `style.css`.
- **Text** is Vietnamese first. The shell, titles and some labels are in `src/locales`; most page text is still Vietnamese only.

## Backend behaviour the UI works around

- Lists can come back as `items: null`.
- `DELETE /admin/patients/:id` is a soft delete; `GET /admin/patients?deleted=true` lists deleted cases and `PATCH /admin/patients/:id/restore` brings one back as `HIDDEN`. Deleted cases return 404 on every other admin route.
- Updating a case profile always sets the case to `HIDDEN`, and the language cannot be changed after creation.
- `PATCH /admin/patients/:id/access-code` sets the 6-character password of a case (empty removes it) without changing its status. exam-service checks it when a session starts.
- The exam list omits AI feedback; `GET /admin/exam-session/:id` has it.
- The exam `to_date` filter compares with midnight, so the UI sends the next day.
- The category `search` parameter returns 500, and cases and user status have no server filter, so these are filtered in the browser.
- Dashboard "processing" counts include expired sessions; the chart subtracts them.
- Images are limited to 5 MB each.

## Tests

Playwright runs its own Vite server on port 4173 with unroutable API hosts, so tests never reach live data. Import `test` from `e2e/support/test.ts`. Use the `signedIn` fixture for a session and `api.fail(method, pattern)` to simulate errors. `@playwright/test` is pinned to an exact version because each release needs its own browser build.
