<script setup lang="ts">
import { caseApi } from '@/api/cases'
import PageHeader from '@/components/common/PageHeader.vue'
import ImageUploader from '@/components/form/ImageUploader.vue'
import RichTextEditor from '@/components/form/RichTextEditor.vue'
import DiagnosisFields from '@/components/patient/DiagnosisFields.vue'
import DiffDiagnosisFields from '@/components/patient/DiffDiagnosisFields.vue'
import ItemActions from '@/components/patient/ItemActions.vue'
import ProfileForm from '@/components/patient/ProfileForm.vue'
import ResultFields from '@/components/patient/ResultFields.vue'
import SectionCard from '@/components/patient/SectionCard.vue'
import { useCategories } from '@/composables/useCategories'
import { RESULT_KINDS } from '@/constants/case'
import type { CaseImage, CaseProfile, DiffDiagnosisDraft, ExamResultDraft, Language, ResultKind } from '@/types'
import { createDiffDraft, createResultDraft } from '@/utils/case'
import { isFormInvalid, notifyError } from '@/utils/notify'
import {
  EditOutlined, ExperimentOutlined, FileTextOutlined, HeartOutlined, MedicineBoxOutlined, RobotOutlined
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const RESULT_SECTIONS = [
  { kind: 'clinical', icon: ExperimentOutlined, title: 'Khám lâm sàng' },
  { kind: 'paraclinical', icon: MedicineBoxOutlined, title: 'Khám cận lâm sàng' }
] as const

const route = useRoute()
const router = useRouter()
const categories = useCategories()

// The new case id lives in the URL so step 2 survives a page reload.
const patientId = computed(() => Number(route.query.patientId) || null)
const language = computed<Language>(() => (route.query.language === 'en' ? 'en' : 'vi'))
const submitting = ref(false)

const profileForm = ref<InstanceType<typeof ProfileForm>>()
const images = ref<CaseImage[]>([])
const profile = ref<CaseProfile>({
  language: 'vi',
  name: '',
  gender: 'MALE',
  age: 50,
  occupation: '',
  reasonForVisit: '',
  medicalHistory: '',
  dentalHistory: '',
  clinicalHistory: ''
})

const results = reactive<Record<ResultKind, ExamResultDraft[]>>({ clinical: [], paraclinical: [] })
const diagnoses = ref<DiffDiagnosisDraft[]>([])
const conclusion = reactive({ finalDiagnosis: '', treatment: '', instruction: '', aiContext: '' })

const removeByKey = (list: { key: number }[], key: number) =>
  list.splice(list.findIndex(item => item.key === key), 1)

const toImageIds = (list: CaseImage[]) => list.map(({ id }) => id)

const submitProfile = async () => {
  submitting.value = true
  try {
    await profileForm.value!.validate()
    const id = await caseApi.create({ ...profile.value, imageIds: toImageIds(images.value) })
    message.success('Tạo thông tin ca bệnh thành công')
    await router.replace({ query: { step: 'step_2', patientId: id, language: profile.value.language } })
  } catch (error) {
    if (isFormInvalid(error)) message.error('Vui lòng điền đầy đủ thông tin bắt buộc')
    else notifyError(error, 'Lỗi khi tạo thông tin bệnh nhân')
  } finally {
    submitting.value = false
  }
}

const findExaminationProblem = () => {
  if ([...results.clinical, ...results.paraclinical].some(({ cateId }) => !cateId)) return 'Vui lòng chọn danh mục cho mọi mục khám'
  if (diagnoses.value.some(({ name }) => !name.trim())) return 'Vui lòng nhập tên cho mọi chẩn đoán phân biệt'
}

const submitExamination = async () => {
  const problem = findExaminationProblem()
  if (problem) {
    message.error(problem)
    return
  }
  submitting.value = true
  try {
    await caseApi.createExamination(patientId.value!, {
      ...conclusion,
      clinicalRs: results.clinical.map(item => ({
        cateId: item.cateId, textResult: item.textResult, imageIds: toImageIds(item.images)
      })),
      paraclinicalRs: results.paraclinical.map(item => ({
        cateId: item.cateId, textResult: item.textResult, score: item.score, imageIds: toImageIds(item.images)
      })),
      diffDiagnosis: diagnoses.value.map(({ name, score }) => ({ name, score }))
    })
    message.success('Tạo ca bệnh thành công')
    await router.push('/patient/cases')
  } catch (error) {
    notifyError(error, 'Lỗi khi lưu thông tin khám')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PageHeader :title="$t('menu.createCase')" description="Tạo mới ca bệnh" />
  <a-steps
    class="steps"
    :current="patientId ? 1 : 0"
    :items="[{ title: 'Thông tin ca bệnh' }, { title: 'Thông tin khám / xét nghiệm / chẩn đoán' }]"
  />

  <a-card v-if="!patientId" class="surface-card">
    <ProfileForm ref="profileForm" v-model="profile">
      <a-form-item label="Hình ảnh minh họa">
        <ImageUploader v-model="images" />
      </a-form-item>
      <a-space>
        <a-button type="primary" :loading="submitting" @click="submitProfile">Tiếp tục</a-button>
        <a-button @click="$router.push('/patient/cases')">Hủy</a-button>
      </a-space>
    </ProfileForm>
  </a-card>

  <a-form v-else layout="vertical">
    <SectionCard
      v-for="{ kind, icon, title } in RESULT_SECTIONS"
      :key="kind"
      :title="title"
      :icon="icon"
      add-label="Thêm mục khám"
      :is-empty="!results[kind].length"
      :empty-text="`Chưa có mục ${RESULT_KINDS[kind].label} nào.`"
      @add="results[kind].push(createResultDraft(categories[kind]))"
    >
      <div v-for="(result, index) in results[kind]" :key="result.key" class="result-item">
        <ResultFields v-model="results[kind][index]" :kind="kind" :language="language" :categories="categories[kind]" />
        <ItemActions @remove="removeByKey(results[kind], result.key)" />
      </div>
    </SectionCard>

    <SectionCard
      title="Chẩn đoán phân biệt"
      :icon="HeartOutlined"
      add-label="Thêm chẩn đoán"
      :is-empty="!diagnoses.length"
      empty-text="Chưa có chẩn đoán phân biệt nào."
      @add="diagnoses.push(createDiffDraft())"
    >
      <div v-for="(diagnosis, index) in diagnoses" :key="diagnosis.key" class="result-item">
        <DiffDiagnosisFields v-model="diagnoses[index]" />
        <ItemActions @remove="removeByKey(diagnoses, diagnosis.key)" />
      </div>
    </SectionCard>

    <SectionCard title="Chẩn đoán & Điều trị" :icon="FileTextOutlined">
      <DiagnosisFields v-model:final-diagnosis="conclusion.finalDiagnosis" v-model:treatment="conclusion.treatment" />
    </SectionCard>
    <SectionCard title="Hướng dẫn" :icon="EditOutlined">
      <RichTextEditor v-model="conclusion.instruction" placeholder="Nhập hướng dẫn chi tiết..." />
    </SectionCard>
    <SectionCard title="Nội dung AI" :icon="RobotOutlined">
      <a-textarea
        v-model:value="conclusion.aiContext"
        :rows="6"
        :maxlength="2000"
        show-count
        placeholder="Nhập nội dung AI (không bắt buộc)"
      />
    </SectionCard>

    <a-space size="large">
      <a-button type="primary" size="large" :loading="submitting" @click="submitExamination">Hoàn thành</a-button>
      <a-button size="large" @click="$router.push('/patient/cases')">Hủy</a-button>
    </a-space>
  </a-form>
</template>

<style scoped>
.steps {
  margin-bottom: var(--space);
}
</style>
