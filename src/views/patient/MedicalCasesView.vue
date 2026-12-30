<script setup lang="ts">
import { caseApi } from '@/api/cases'
import PageHeader from '@/components/common/PageHeader.vue'
import RowAction from '@/components/common/RowAction.vue'
import AccessCodeModal from '@/components/patient/AccessCodeModal.vue'
import { usePagination } from '@/composables/usePagination'
import { useResponsiveTable } from '@/composables/useResponsiveTable'
import { CASE_STATUSES, LANGUAGES } from '@/constants/case'
import type { CaseListItem } from '@/types'
import { formatDateTime } from '@/utils/date'
import { notifyError } from '@/utils/notify'
import { matchesSearch } from '@/utils/text'
import { DeleteOutlined, EditOutlined, EyeOutlined, LockOutlined, PlusOutlined, UndoOutlined, UnlockOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { computed, onMounted, ref, watch } from 'vue'

const cases = ref<CaseListItem[]>([])
const loading = ref(false)
const search = ref('')
const codeTarget = ref<CaseListItem | null>(null)
const view = ref<'active' | 'deleted'>('active')
const VIEWS = [
  { value: 'active', label: 'Đang dùng' },
  { value: 'deleted', label: 'Đã xóa' }
]
const pagination = usePagination('ca bệnh')

const visibleCases = computed(() => cases.value.filter(({ name, reasonForVisit }) => matchesSearch(search.value, name, reasonForVisit)))

const toFilters = (labels: Record<string, { text: string }>) =>
  Object.entries(labels).map(([value, { text }]) => ({ value, text }))

const activeColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 50, denseWidth: 45 },
  { title: 'Tên ca bệnh', dataIndex: 'name', key: 'name', width: 176, denseWidth: 188 },
  {
    title: 'Ngôn ngữ', dataIndex: 'language', key: 'language', width: 125, denseWidth: 100,
    filters: toFilters(LANGUAGES),
    onFilter: (value: string, record: CaseListItem) => record.language === value
  },
  {
    title: 'Lượt TH', dataIndex: 'requestCount', key: 'requestCount', width: 105, denseWidth: 85,
    sorter: (a: CaseListItem, b: CaseListItem) => a.requestCount - b.requestCount
  },
  {
    title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 150, denseWidth: 130,
    filters: toFilters(CASE_STATUSES),
    onFilter: (value: string, record: CaseListItem) => record.status === value
  },
  {
    title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', width: 170, denseWidth: 125,
    sorter: (a: CaseListItem, b: CaseListItem) => a.createdAt.localeCompare(b.createdAt)
  },
  { title: 'Hành động', key: 'actions', width: 295, denseWidth: 148, fixed: 'right' }
]

const deletedColumns = [
  ...activeColumns.filter(({ key }) => ['id', 'name', 'language', 'requestCount'].includes(key)),
  {
    title: 'Ngày xóa', dataIndex: 'deletedAt', key: 'deletedAt', width: 170, denseWidth: 130,
    sorter: (a: CaseListItem, b: CaseListItem) => (a.deletedAt ?? '').localeCompare(b.deletedAt ?? '')
  },
  { title: 'Người xóa', dataIndex: 'updatedBy', key: 'updatedBy', width: 190, denseWidth: 150 },
  { title: 'Hành động', key: 'actions', width: 140, denseWidth: 85, fixed: 'right' }
]

const { columns, scroll, size } = useResponsiveTable(() => (view.value === 'deleted' ? deletedColumns : activeColumns))

const load = async () => {
  const requested = view.value
  loading.value = true
  try {
    const items = await caseApi.listAll(requested === 'deleted')
    if (view.value === requested) cases.value = items
  } catch (error) {
    notifyError(error, 'Lỗi khi tải ca bệnh')
  } finally {
    if (view.value === requested) loading.value = false
  }
}

watch(view, () => {
  cases.value = []
  pagination.current = 1
  load()
})

const removeCase = async ({ id }: CaseListItem) => {
  try {
    await caseApi.remove(id)
    message.success('Đã xóa ca bệnh. Bạn có thể khôi phục trong mục Đã xóa.')
    await load()
  } catch (error) {
    notifyError(error, 'Không xóa được ca bệnh')
  }
}

const restoreCase = async ({ id }: CaseListItem) => {
  try {
    await caseApi.restore(id)
    message.success('Đã khôi phục ca bệnh ở trạng thái Ẩn')
    await load()
  } catch (error) {
    notifyError(error, 'Không khôi phục được ca bệnh')
  }
}

const toggleStatus = async (record: CaseListItem, isVisible: boolean) => {
  record.statusLoading = true
  try {
    const status = isVisible ? 'VISIBLE' : 'HIDDEN'
    await caseApi.setStatus(record.id, status)
    record.status = status
    message.success(`Đã ${isVisible ? 'hiển thị' : 'ẩn'} ca bệnh thành công`)
  } catch (error) {
    notifyError(error, 'Lỗi khi cập nhật trạng thái ca bệnh')
  } finally {
    record.statusLoading = false
  }
}

const handleTableChange = ({ current, pageSize }: { current: number; pageSize: number }) => {
  Object.assign(pagination, { current, pageSize })
}

onMounted(load)
</script>

<template>
  <PageHeader :title="$t('cases.title')" description="Quản lý thông tin ca bệnh trong hệ thống" />
  <a-card class="surface-card">
    <div class="table-toolbar">
      <a-segmented v-model:value="view" :options="VIEWS" />
      <a-input-search
        v-model:value="search"
        class="search-input"
        :placeholder="`${$t('common.search')} ca bệnh`"
        allow-clear
        @change="pagination.current = 1"
      />
      <a-button type="primary" @click="$router.push('/patient/cases/create')">
        <template #icon><PlusOutlined /></template>
        {{ $t('common.add') }}
      </a-button>
    </div>
    <a-table
      :columns="columns"
      :data-source="visibleCases"
      :loading="loading"
      :pagination="{ ...pagination, total: undefined }"
      :scroll="scroll"
      :size="size"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <a-space v-if="column.key === 'status'">
          <a-switch
            :checked="record.status === 'VISIBLE'"
            :loading="record.statusLoading"
            :aria-label="`Hiển thị ${record.name}`"
            @change="toggleStatus(record as CaseListItem, $event as boolean)"
          />
          {{ CASE_STATUSES[(record as CaseListItem).status]?.text ?? record.status }}
        </a-space>
        <a-tag v-else-if="column.key === 'language'" :color="LANGUAGES[(record as CaseListItem).language]?.color">
          {{ LANGUAGES[(record as CaseListItem).language]?.text ?? record.language }}
        </a-tag>
        <template v-else-if="column.key === 'createdAt'">{{ formatDateTime(record.createdAt) }}</template>
        <template v-else-if="column.key === 'deletedAt'">{{ formatDateTime(record.deletedAt) }}</template>
        <RowAction
          v-else-if="column.key === 'actions' && view === 'deleted'"
          label="Khôi phục"
          :icon="UndoOutlined"
          @click="restoreCase(record as CaseListItem)"
        />
        <a-space v-else-if="column.key === 'actions'" :size="4">
          <RowAction :label="$t('cases.viewDetail')" :icon="EyeOutlined" @click="$router.push(`/patient/cases/${record.id}`)" />
          <RowAction :label="$t('common.edit')" :icon="EditOutlined" @click="$router.push(`/patient/cases/${record.id}/edit`)" />
          <a-button
            type="text"
            size="small"
            aria-label="Mật khẩu"
            :title="record.accessCode ? `Mật khẩu: ${record.accessCode}` : 'Đặt mật khẩu'"
            @click="codeTarget = record as CaseListItem"
          >
            <template #icon>
              <LockOutlined v-if="record.accessCode" class="locked" />
              <UnlockOutlined v-else />
            </template>
          </a-button>
          <a-popconfirm
            title="Xóa ca bệnh này?"
            description="Sinh viên sẽ không thấy ca này nữa. Kết quả thi cũ vẫn giữ nguyên và bạn có thể khôi phục."
            ok-text="Xóa"
            cancel-text="Hủy"
            :overlay-style="{ maxWidth: '320px' }"
            @confirm="removeCase(record as CaseListItem)"
          >
            <a-button type="text" danger size="small" aria-label="Xóa" title="Xóa">
              <template #icon><DeleteOutlined /></template>
            </a-button>
          </a-popconfirm>
        </a-space>
      </template>
    </a-table>
  </a-card>
  <AccessCodeModal :target="codeTarget" @close="codeTarget = null" @saved="codeTarget!.accessCode = $event" />
</template>

<style scoped>
.locked {
  color: var(--primary);
}
</style>
