<script setup lang="ts">
import { userApi } from '@/api/users'
import PageHeader from '@/components/common/PageHeader.vue'
import type { Role, User } from '@/types'
import { notifyError } from '@/utils/notify'
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const roles = ref<Role[]>([])
const user = ref<User | null>(null)
const selectedRoleIds = ref<number[]>([])
const userId = ref('')
const loading = ref(false)
const saving = ref(false)

const resetSelection = () => {
  selectedRoleIds.value = user.value?.roles?.map(({ id }) => id) ?? []
}

const loadUser = async (id: string) => {
  loading.value = true
  try {
    user.value = await userApi.get(id)
  } catch (error) {
    user.value = null
    notifyError(error, 'Không tìm thấy người dùng với ID này')
  } finally {
    resetSelection()
    loading.value = false
  }
}

const loadRoles = async () => {
  try {
    roles.value = await userApi.listRoles()
  } catch (error) {
    notifyError(error, 'Lỗi khi tải danh sách vai trò')
  }
}

const handleSearch = () => {
  const id = userId.value.trim()
  if (id) loadUser(id)
  else message.warning('Vui lòng nhập ID người dùng')
}

const save = async () => {
  if (!user.value) return
  saving.value = true
  try {
    await userApi.setRoles(user.value.id, selectedRoleIds.value)
    message.success('Cập nhật phân quyền thành công!')
    await loadUser(user.value.id)
  } catch (error) {
    notifyError(error, 'Có lỗi xảy ra khi cập nhật phân quyền')
  } finally {
    saving.value = false
  }
}

watch(() => route.query.userId, id => {
  if (typeof id !== 'string' || !id) return
  userId.value = id
  loadUser(id)
}, { immediate: true })

onMounted(loadRoles)
</script>

<template>
  <PageHeader :title="$t('menu.userPermissions')" description="Quản lý phân quyền người dùng trong hệ thống" />
  <a-card class="surface-card">
    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :xs="24" :lg="10">
          <a-form-item label="ID người dùng">
            <a-input-search
              v-model:value="userId"
              placeholder="VD: 1949431646327410688"
              enter-button="Tìm"
              :loading="loading"
              @search="handleSearch"
            />
          </a-form-item>
        </a-col>
        <template v-if="user">
          <a-col :xs="24" :lg="9">
            <a-form-item label="Vai trò hiện tại">
              <a-tag v-for="role in user.roles" :key="role.id" color="blue">{{ role.name }}</a-tag>
              <span v-if="!user.roles?.length">Chưa có vai trò</span>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :lg="5">
            <a-form-item label="Trạng thái">
              <a-tag :color="user.isActive ? 'green' : 'red'">{{ user.isActive ? 'Hoạt động' : 'Không hoạt động' }}</a-tag>
            </a-form-item>
          </a-col>
        </template>
      </a-row>
    </a-form>

    <a-empty v-if="!user" description="Vui lòng chọn người dùng để phân quyền" />
    <template v-else>
      <div class="table-toolbar">
        <h3>Phân quyền cho: {{ user.fullname || user.username }}</h3>
        <a-space>
          <a-button @click="resetSelection">
            <template #icon><ReloadOutlined /></template>
            Đặt lại
          </a-button>
          <a-button type="primary" :loading="saving" :disabled="!roles.length" @click="save">
            <template #icon><SaveOutlined /></template>
            Lưu thay đổi
          </a-button>
        </a-space>
      </div>
      <a-checkbox-group v-model:value="selectedRoleIds" class="roles">
        <a-row :gutter="[16, 12]">
          <a-col v-for="role in roles" :key="role.id" :xs="24" :md="12" :xl="8" :xxl="6">
            <a-checkbox :value="role.id">
              <strong>{{ role.name }}</strong>
              <div class="role-description">{{ role.description }}</div>
            </a-checkbox>
          </a-col>
        </a-row>
      </a-checkbox-group>
    </template>
  </a-card>
</template>

<style scoped>
.roles {
  display: block;
}

.role-description {
  font-size: max(12px, calc(var(--font-size) - 2px));
  color: var(--text-secondary);
}
</style>
