<script setup lang="ts">
import { GENDERS, LANGUAGES } from '@/constants/case'
import type { CaseProfile } from '@/types'
import type { FormInstance } from 'ant-design-vue'
import { ref } from 'vue'

defineProps<{ isLanguageLocked?: boolean }>()
const profile = defineModel<CaseProfile>({ required: true })

const HISTORY_FIELDS = [
  { name: 'medicalHistory', label: 'Tiền sử bệnh' },
  { name: 'dentalHistory', label: 'Tiền sử răng miệng' },
  { name: 'clinicalHistory', label: 'Tiền sử lâm sàng' }
] as const

const languageOptions = Object.entries(LANGUAGES).map(([value, { text }]) => ({ value, label: text }))
const genderOptions = Object.entries(GENDERS).map(([value, label]) => ({ value, label }))

const rules = {
  name: [{ required: true, whitespace: true, message: 'Vui lòng nhập tên ca bệnh', trigger: 'blur' }],
  language: [{ required: true, message: 'Vui lòng chọn ngôn ngữ', trigger: 'change' }],
  gender: [{ required: true, message: 'Vui lòng chọn giới tính', trigger: 'change' }],
  age: [{ required: true, message: 'Vui lòng nhập tuổi', trigger: 'change' }]
}

const form = ref<FormInstance>()
defineExpose({ validate: () => form.value!.validate() })
</script>

<template>
  <a-form ref="form" :model="profile" :rules="rules" layout="vertical">
    <a-row :gutter="16">
      <a-col :xs="24" :md="12">
        <a-form-item name="name" label="Tên ca bệnh">
          <a-input v-model:value="profile.name" :maxlength="150" placeholder="Nhập tên ca bệnh" />
        </a-form-item>
      </a-col>
      <a-col :xs="12" :md="6">
        <a-form-item name="language" label="Ngôn ngữ" :tooltip="isLanguageLocked && 'Không đổi được sau khi tạo ca bệnh'">
          <a-select v-model:value="profile.language" :options="languageOptions" :disabled="isLanguageLocked" />
        </a-form-item>
      </a-col>
      <a-col :xs="12" :md="6">
        <a-form-item name="gender" label="Giới tính">
          <a-select v-model:value="profile.gender" :options="genderOptions" />
        </a-form-item>
      </a-col>
      <a-col :xs="24" :md="12">
        <a-form-item name="age" label="Tuổi">
          <a-input-number v-model:value="profile.age" :min="1" :max="150" :precision="0" class="full-width" />
        </a-form-item>
      </a-col>
      <a-col :xs="24" :md="12">
        <a-form-item name="occupation" label="Nghề nghiệp">
          <a-input v-model:value="profile.occupation" :maxlength="40" placeholder="Nhập nghề nghiệp" />
        </a-form-item>
      </a-col>
      <a-col :span="24">
        <a-form-item name="reasonForVisit" label="Lý do khám">
          <a-textarea v-model:value="profile.reasonForVisit" :rows="3" :maxlength="1000" placeholder="Nhập lý do khám" />
        </a-form-item>
      </a-col>
      <a-col v-for="field in HISTORY_FIELDS" :key="field.name" :xs="24" :md="8">
        <a-form-item :name="field.name" :label="field.label">
          <a-textarea
            v-model:value="profile[field.name]"
            :rows="3"
            :maxlength="1000"
            :placeholder="`Nhập ${field.label.toLowerCase()}`"
          />
        </a-form-item>
      </a-col>
    </a-row>
    <slot />
  </a-form>
</template>

<style scoped>
.full-width {
  width: 100%;
}
</style>
