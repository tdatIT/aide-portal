<script setup lang="ts">
import { caseApi } from '@/api/cases'
import PageHeader from '@/components/common/PageHeader.vue'
import { usePagination } from '@/composables/usePagination'
import { CASE_STATUSES, LANGUAGES } from '@/constants/case'
import type { CaseListItem } from '@/types'
import { formatDateTime } from '@/utils/date'
import { notifyError } from '@/utils/notify'
import { matchesSearch } from '@/utils/text'
import { EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { computed, onMounted, ref } from 'vue'

const cases = ref<CaseListItem[]>([])
const loading = ref(false)
const search = ref('')
const pagination = usePagination('ca bệnh')

const visibleCases = computed(() => cases.value.filter(({ name, reasonForVisit }) => matchesSearch(search.value, name, reasonForVisit)))

const toFilters = (labels: Record<string, { text: string }>) =>
  Object.entries(labels).map(([value, { text }]) => ({ value, text }))

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: 'Tên ca bệnh', dataIndex: 'name', key: 'name', width: 210 },
  {
    title: 'Ngôn ngữ', dataIndex: 'language', key: 'language', width: 130,
    filters: toFilters(LANGUAGES),
    onFilter: (value: string, record: CaseListItem) => record.language === value
  },
  {
    title: 'Lượt TH', dataIndex: 'requestCount', key: 'requestCount', width: 110,
    sorter: (a: CaseListItem, b: CaseListItem) => a.requestCount - b.requestCount
  },
  {
    title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 165,
    filters: toFilters(CASE_STATUSES),
    onFilter: (value: string, record: CaseListItem) => record.status === value
  },
  {
    title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', width: 180,
    sorter: (a: CaseListItem, b: CaseListItem) => a.createdAt.localeCompare(b.createdAt)
  },
  { title: 'Hành động', key: 'actions', width: 250, fixed: 'right' }
]

const load = async () => {
  loading.value = true
  try {
    cases.value = await caseApi.listAll()
  } catch (error) {
    notifyError(error, 'Lỗi khi tải ca bệnh')
  } finally {
    loading.value = false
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
      :scroll="{ x: 1095 }"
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
        <a-space v-else-if="column.key === 'actions'">
          <a-button type="text" size="small" @click="$router.push(`/patient/cases/${record.id}`)">
            <template #icon><EyeOutlined /></template>
            {{ $t('cases.viewDetail') }}
          </a-button>
          <a-button type="text" size="small" @click="$router.push(`/patient/cases/${record.id}/edit`)">
            <template #icon><EditOutlined /></template>
            {{ $t('common.edit') }}
          </a-button>
        </a-space>
      </template>
    </a-table>
  </a-card>
</template>
