<script setup lang="ts">
import { categoryApi } from '@/api/categories'
import { usePagination } from '@/composables/usePagination'
import { useResponsiveTable } from '@/composables/useResponsiveTable'
import type { Category, CategoryPayload, ResultKind } from '@/types'
import { formatDateTime } from '@/utils/date'
import { isFormInvalid, notifyError } from '@/utils/notify'
import { matchesSearch } from '@/utils/text'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { message, type FormInstance } from 'ant-design-vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ kind: ResultKind }>()
const { t } = useI18n()

const categories = ref<Category[]>([])
const loading = ref(false)
const search = ref('')
const pagination = usePagination('mục')
const label = computed(() => t(`categories.${props.kind}`))

const isModalOpen = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const form = reactive<CategoryPayload>({ nameVi: '', nameEn: '', description: '' })
const rules = {
  nameVi: [{ required: true, whitespace: true, message: 'Vui lòng nhập tên danh mục', trigger: 'blur' }]
}

const visibleCategories = computed(() =>
  categories.value.filter(({ nameVi, nameEn, description }) => matchesSearch(search.value, nameVi, nameEn, description))
)

const { columns, scroll, size } = useResponsiveTable(() => [
  { title: t('common.id'), dataIndex: 'id', key: 'id', width: 70, denseWidth: 50 },
  {
    title: t('categories.nameVi'), dataIndex: 'nameVi', key: 'nameVi', width: 235, denseWidth: 190,
    sorter: (a: Category, b: Category) => a.nameVi.localeCompare(b.nameVi, 'vi')
  },
  {
    title: t('categories.nameEn'), dataIndex: 'nameEn', key: 'nameEn', width: 235, denseWidth: 190,
    sorter: (a: Category, b: Category) => a.nameEn.localeCompare(b.nameEn)
  },
  { title: t('categories.description'), dataIndex: 'description', key: 'description', width: 235, denseWidth: 185 },
  {
    title: t('common.createdAt'), dataIndex: 'createdAt', key: 'createdAt', width: 170, denseWidth: 125,
    sorter: (a: Category, b: Category) => a.createdAt.localeCompare(b.createdAt)
  },
  { title: t('common.actions'), key: 'actions', width: 115, denseWidth: 80, fixed: 'right' }
])

const load = async () => {
  loading.value = true
  try {
    categories.value = await categoryApi.listAll(props.kind)
  } catch (error) {
    notifyError(error, `Lỗi khi tải danh mục ${label.value.toLowerCase()}`)
  } finally {
    loading.value = false
  }
}

const openModal = (category?: Category) => {
  editingId.value = category?.id ?? null
  Object.assign(form, {
    nameVi: category?.nameVi ?? '',
    nameEn: category?.nameEn ?? '',
    description: category?.description ?? ''
  })
  isModalOpen.value = true
}

const save = async () => {
  saving.value = true
  try {
    await formRef.value!.validate()
    if (editingId.value) await categoryApi.update(props.kind, editingId.value, form)
    else await categoryApi.create(props.kind, form)
    message.success(editingId.value ? 'Cập nhật thành công!' : 'Thêm mới thành công!')
    isModalOpen.value = false
    await load()
  } catch (error) {
    if (!isFormInvalid(error)) notifyError(error, 'Không lưu được danh mục')
  } finally {
    saving.value = false
  }
}

const remove = async (id: number) => {
  try {
    await categoryApi.remove(props.kind, id)
    message.success('Xóa thành công!')
    await load()
  } catch (error) {
    notifyError(error, 'Không xóa được danh mục')
  }
}

const handleTableChange = ({ current, pageSize }: { current: number; pageSize: number }) => {
  Object.assign(pagination, { current, pageSize })
}

onMounted(load)
</script>

<template>
  <a-card class="surface-card" :title="label">
    <template #extra>
      <a-button type="primary" @click="openModal()">
        <template #icon><PlusOutlined /></template>
        {{ $t('common.add') }}
      </a-button>
    </template>

    <div class="table-toolbar">
      <a-input-search
        v-model:value="search"
        class="search-input"
        :placeholder="`${$t('common.search')} ${label.toLowerCase()}`"
        allow-clear
        @change="pagination.current = 1"
      />
    </div>

    <a-table
      :columns="columns"
      :data-source="visibleCategories"
      :loading="loading"
      :pagination="{ ...pagination, total: visibleCategories.length }"
      :scroll="scroll"
      :size="size"
      row-key="id"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'createdAt'">{{ formatDateTime(record.createdAt) }}</template>
        <a-space v-else-if="column.key === 'actions'" :size="4">
          <a-button type="text" size="small" aria-label="Chỉnh sửa" title="Chỉnh sửa" @click="openModal(record as Category)">
            <template #icon><EditOutlined /></template>
          </a-button>
          <a-popconfirm title="Bạn có chắc chắn muốn xóa?" @confirm="remove(record.id)">
            <a-button type="text" danger size="small" aria-label="Xóa" title="Xóa">
              <template #icon><DeleteOutlined /></template>
            </a-button>
          </a-popconfirm>
        </a-space>
      </template>
    </a-table>

    <a-modal
      v-model:open="isModalOpen"
      :title="`${editingId ? $t('common.edit') : $t('common.add')} ${label}`"
      :confirm-loading="saving"
      destroy-on-close
      @ok="save"
    >
      <a-form ref="formRef" :model="form" :rules="rules" layout="vertical">
        <a-form-item name="nameVi" :label="$t('categories.nameVi')">
          <a-input v-model:value="form.nameVi" :maxlength="100" :placeholder="$t('categories.nameVi')" />
        </a-form-item>
        <a-form-item name="nameEn" :label="$t('categories.nameEn')">
          <a-input v-model:value="form.nameEn" :maxlength="100" :placeholder="$t('categories.nameEn')" />
        </a-form-item>
        <a-form-item name="description" :label="$t('categories.description')">
          <a-textarea v-model:value="form.description" :maxlength="250" :rows="3" :placeholder="$t('categories.description')" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>
