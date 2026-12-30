<script setup lang="ts">
import { caseApi } from '@/api/cases'
import { ACCESS_CODE_LENGTH } from '@/constants/case'
import { createAccessCode } from '@/utils/case'
import { notifyError } from '@/utils/notify'
import { message } from 'ant-design-vue'
import { computed, ref, watch } from 'vue'

const props = defineProps<{ target: { id: number; name: string; accessCode?: string } | null }>()
const emit = defineEmits<{ close: []; saved: [accessCode: string] }>()

const code = ref('')
const saving = ref(false)
const isValid = computed(() => code.value.length === ACCESS_CODE_LENGTH)

watch(() => props.target, target => (code.value = target?.accessCode ?? ''))

const setCode = (value: string) => {
  code.value = value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

const save = async (accessCode: string) => {
  saving.value = true
  try {
    await caseApi.setAccessCode(props.target!.id, accessCode)
    message.success(accessCode ? `Đã đặt mật khẩu ${accessCode}` : 'Đã bỏ mật khẩu')
    emit('saved', accessCode)
    emit('close')
  } catch (error) {
    notifyError(error, 'Không lưu được mật khẩu ca bệnh')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <a-modal :open="target !== null" title="Mật khẩu ca bệnh" @cancel="emit('close')">
    <p>
      Sinh viên phải nhập đúng {{ ACCESS_CODE_LENGTH }} ký tự này mới bắt đầu được ca
      <strong>{{ target?.name }}</strong>. Người đang làm dở không bị ảnh hưởng.
    </p>
    <a-input-group compact class="code-row">
      <a-input
        :value="code"
        class="code-input"
        aria-label="Mật khẩu ca bệnh"
        placeholder="VD: AB12CD"
        autocomplete="off"
        :maxlength="ACCESS_CODE_LENGTH"
        @update:value="setCode"
        @press-enter="isValid && !saving && save(code)"
      />
      <a-button @click="code = createAccessCode()">Tạo ngẫu nhiên</a-button>
    </a-input-group>
    <small>Đúng {{ ACCESS_CODE_LENGTH }} chữ cái không dấu hoặc chữ số, không phân biệt hoa thường.</small>
    <template #footer>
      <a-button v-if="target?.accessCode" danger :disabled="saving" @click="save('')">Bỏ mật khẩu</a-button>
      <a-button @click="emit('close')">Hủy</a-button>
      <a-button type="primary" :disabled="!isValid" :loading="saving" @click="save(code)">Lưu</a-button>
    </template>
  </a-modal>
</template>

<style scoped>
.code-row {
  display: flex;
  margin: 12px 0 8px;
}

.code-input {
  flex: 1;
  font-family: monospace;
  letter-spacing: 0.2em;
}
</style>
