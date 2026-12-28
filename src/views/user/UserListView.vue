<script setup lang="ts">
import { userApi, type UserQuery } from '@/api/users'
import PageHeader from '@/components/common/PageHeader.vue'
import RowAction from '@/components/common/RowAction.vue'
import { usePagination } from '@/composables/usePagination'
import { useResponsiveTable } from '@/composables/useResponsiveTable'
import type { Page, User } from '@/types'
import { formatDateTime } from '@/utils/date'
import { notifyError } from '@/utils/notify'
import { KeyOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { onMounted, ref } from 'vue'

const SORT_FIELDS: Record<string, string> = { fullname: 'full_name', email: 'email', createdAt: 'created_at' }

const users = ref<User[]>([])
const loading = ref(false)
const search = ref('')
const activeFilter = ref<'active' | 'inactive'>()
const sort = ref<Pick<UserQuery, 'sort_field' | 'sort_direction'>>({})
const pagination = usePagination('người dùng')

const activeOptions = [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]

const { columns, scroll, size } = useResponsiveTable([
  { title: 'ID', dataIndex: 'id', key: 'id', width: 190, denseWidth: 155 },
  { title: 'Họ và tên', dataIndex: 'fullname', key: 'fullname', width: 180, denseWidth: 150, sorter: true },
  { title: 'Email', dataIndex: 'email', key: 'email', width: 220, denseWidth: 190, sorter: true },
  { title: 'Trạng thái', key: 'isActive', width: 120, denseWidth: 100 },
  { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', width: 170, denseWidth: 125, sorter: true },
  { title: 'Hành động', key: 'actions', width: 140, denseWidth: 85, fixed: 'right' }
])

// The API has no status filter, so the matching users are filtered here.
const loadFiltered = async (query: UserQuery): Promise<Page<User>> => {
  const matches = (await userApi.listAll(query)).filter(user => user.isActive === (activeFilter.value === 'active'))
  const start = (pagination.current - 1) * pagination.pageSize
  return { items: matches.slice(start, start + pagination.pageSize), total: matches.length }
}

let lastRequest = 0
const load = async () => {
  const request = ++lastRequest
  loading.value = true
  try {
    const query = { ...sort.value, search: search.value.trim() || undefined }
    const page = activeFilter.value
      ? await loadFiltered(query)
      : await userApi.list({ ...query, page: pagination.current, size: pagination.pageSize })
    if (request !== lastRequest) return
    users.value = page.items
    pagination.total = page.total
  } catch (error) {
    notifyError(error, 'Lỗi khi tải danh sách người dùng')
  } finally {
    if (request === lastRequest) loading.value = false
  }
}

const reloadFromStart = () => {
  pagination.current = 1
  load()
}

const handleTableChange = (
  { current, pageSize }: { current: number; pageSize: number },
  _filters: unknown,
  { columnKey, order }: { columnKey?: string; order?: 'ascend' | 'descend' }
) => {
  Object.assign(pagination, { current, pageSize })
  sort.value = order && columnKey
    ? { sort_field: SORT_FIELDS[columnKey], sort_direction: order === 'ascend' ? 'asc' : 'desc' }
    : {}
  load()
}

const toggleActive = async (user: User, isActive: boolean) => {
  user.statusLoading = true
  try {
    await userApi.setActive(user.id, isActive)
    user.isActive = isActive
    message.success(`Đã ${isActive ? 'kích hoạt' : 'vô hiệu hóa'} người dùng thành công!`)
  } catch (error) {
    notifyError(error, 'Có lỗi xảy ra khi cập nhật trạng thái người dùng')
  } finally {
    user.statusLoading = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="$t('menu.userList')" description="Quản lý thông tin người dùng trong hệ thống" />
  <a-card class="surface-card">
    <div class="table-toolbar">
      <a-input-search
        v-model:value="search"
        class="search-input"
        :placeholder="`${$t('common.search')} người dùng`"
        allow-clear
        @search="reloadFromStart"
      />
      <a-select
        v-model:value="activeFilter"
        class="status-filter"
        placeholder="Lọc theo trạng thái"
        :options="activeOptions"
        allow-clear
        @change="reloadFromStart"
      />
    </div>
    <a-table
      :columns="columns"
      :data-source="users"
      :loading="loading"
      :pagination="pagination"
      :scroll="scroll"
      :size="size"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <a-switch
          v-if="column.key === 'isActive'"
          :checked="record.isActive"
          :loading="record.statusLoading"
          checked-children="Active"
          un-checked-children="Inactive"
          @change="toggleActive(record as User, $event as boolean)"
        />
        <template v-else-if="column.key === 'createdAt'">{{ formatDateTime(record.createdAt) }}</template>
        <RowAction
          v-else-if="column.key === 'actions'"
          label="Phân quyền"
          :icon="KeyOutlined"
          @click="$router.push({ path: '/user/permissions', query: { userId: record.id } })"
        />
      </template>
    </a-table>
  </a-card>
</template>

<style scoped>
.status-filter {
  width: 180px;
}
</style>
