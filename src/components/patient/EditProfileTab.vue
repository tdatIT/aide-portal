<script setup lang="ts">
import { caseApi } from '@/api/cases'
import ImageUploader from '@/components/form/ImageUploader.vue'
import RichTextEditor from '@/components/form/RichTextEditor.vue'
import type { CaseDetail, CaseImage, CaseProfile } from '@/types'
import { toPersistedImages } from '@/utils/case'
import { isFormInvalid, notifyError } from '@/utils/notify'
import { message } from 'ant-design-vue'
import { ref } from 'vue'
import ProfileForm from './ProfileForm.vue'
import SectionCard from './SectionCard.vue'

const props = defineProps<{ caseData: CaseDetail }>()
const emit = defineEmits<{ saved: [] }>()

const { caseData } = props
const profile = ref<CaseProfile & { aiContext: string; instruction: string }>({
  name: caseData.name,
  language: caseData.language,
  gender: caseData.gender,
  age: caseData.age,
  occupation: caseData.occupation,
  reasonForVisit: caseData.reasonForVisit,
  medicalHistory: caseData.medicalHistory,
  dentalHistory: caseData.dentalHistory,
  clinicalHistory: caseData.clinicalHistory,
  aiContext: caseData.aiContext ?? '',
  instruction: caseData.instruction ?? ''
})
const images = ref<CaseImage[]>(toPersistedImages(caseData.images))
const form = ref<InstanceType<typeof ProfileForm>>()
const submitting = ref(false)

const save = async () => {
  submitting.value = true
  try {
    await form.value!.validate()
    await caseApi.updateProfile(caseData.id, { ...profile.value, imageIds: images.value.map(({ id }) => id) })
    images.value = toPersistedImages(images.value)
    message.success('Cập nhật thông tin thành công. Ca bệnh đã chuyển sang trạng thái Ẩn.')
    emit('saved')
  } catch (error) {
    if (isFormInvalid(error)) message.error('Vui lòng điền đầy đủ thông tin bắt buộc')
    else notifyError(error, 'Lỗi khi cập nhật thông tin')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <SectionCard title="Thông tin ca bệnh">
    <a-alert class="hidden-notice" type="info" show-icon message="Sau khi cập nhật thông tin, ca bệnh tự chuyển sang Ẩn. Bật lại ở danh sách ca bệnh." />
    <ProfileForm ref="form" v-model="profile" is-language-locked>
      <a-form-item label="Nội dung AI">
        <a-textarea v-model:value="profile.aiContext" :rows="6" placeholder="Nhập nội dung AI" />
      </a-form-item>
      <a-form-item label="Hướng dẫn">
        <RichTextEditor v-model="profile.instruction" placeholder="Nhập hướng dẫn chi tiết..." />
      </a-form-item>
      <a-form-item label="Hình ảnh minh họa">
        <ImageUploader v-model="images" />
      </a-form-item>
      <a-space>
        <a-button type="primary" :loading="submitting" @click="save">Cập nhật thông tin</a-button>
        <a-button @click="$router.push(`/patient/cases/${caseData.id}`)">Hủy</a-button>
      </a-space>
    </ProfileForm>
  </SectionCard>
</template>

<style scoped>
.hidden-notice {
  margin-bottom: 16px;
}
</style>
