<script setup lang="ts">
import ImageGrid from '@/components/common/ImageGrid.vue'
import RichTextContent from '@/components/common/RichTextContent.vue'
import AccessCodeModal from '@/components/patient/AccessCodeModal.vue'
import CaseNotFound from '@/components/patient/CaseNotFound.vue'
import ResultList from '@/components/patient/ResultList.vue'
import { useCaseDetail } from '@/composables/useCaseDetail'
import { CASE_STATUSES, GENDERS, LANGUAGES } from '@/constants/case'
import { formatDateTime } from '@/utils/date'
import { EditOutlined } from '@ant-design/icons-vue'
import { ref } from 'vue'

const props = defineProps<{ id: string }>()
const { caseData, loading, notFound } = useCaseDetail(props.id)
const isCodeOpen = ref(false)

const OVERVIEW_FIELDS = [
  { key: 'reasonForVisit', label: 'Lý do khám' },
  { key: 'medicalHistory', label: 'Tiền sử bệnh' },
  { key: 'dentalHistory', label: 'Tiền sử răng miệng' },
  { key: 'clinicalHistory', label: 'Tiền sử lâm sàng' },
  { key: 'aiContext', label: 'AI Context' }
] as const
</script>

<template>
  <CaseNotFound v-if="notFound" />
  <a-spin v-else :spinning="loading">
    <template v-if="caseData">
      <a-page-header :title="`Chi tiết ca bệnh #${caseData.id}`" class="page-header" @back="$router.push('/patient/cases')">
        <template #tags>
          <a-tag :color="CASE_STATUSES[caseData.status]?.color">
            {{ CASE_STATUSES[caseData.status]?.text ?? caseData.status }}
          </a-tag>
        </template>
        <template #extra>
          <a-button @click="$router.push(`/patient/cases/${caseData.id}/edit`)">
            <template #icon><EditOutlined /></template>
            Chỉnh sửa
          </a-button>
        </template>
      </a-page-header>

      <a-row :gutter="[16, 16]">
        <a-col :xs="24" :xl="8">
          <a-card title="Thông tin ca bệnh" class="surface-card info-card">
            <h3>{{ caseData.name }}</h3>
            <a-descriptions :column="1" size="small">
              <a-descriptions-item label="Tuổi">{{ caseData.age }}</a-descriptions-item>
              <a-descriptions-item label="Giới tính">{{ GENDERS[caseData.gender] ?? caseData.gender }}</a-descriptions-item>
              <a-descriptions-item label="Nghề nghiệp">{{ caseData.occupation || 'N/A' }}</a-descriptions-item>
              <a-descriptions-item label="Ngôn ngữ">
                <a-tag :color="LANGUAGES[caseData.language]?.color">
                  {{ LANGUAGES[caseData.language]?.text ?? caseData.language }}
                </a-tag>
              </a-descriptions-item>
              <a-descriptions-item label="Lượt thực hiện">{{ caseData.requestCount }}</a-descriptions-item>
              <a-descriptions-item label="Mật khẩu">
                <span>{{ caseData.accessCode || 'Không đặt' }}</span>
                <a-button type="link" size="small" @click="isCodeOpen = true">
                  {{ caseData.accessCode ? 'Đổi mật khẩu' : 'Đặt mật khẩu' }}
                </a-button>
              </a-descriptions-item>
            </a-descriptions>
          </a-card>
          <a-card title="Hình ảnh" class="surface-card">
            <ImageGrid v-if="caseData.images?.length" :images="caseData.images" :size="100" />
            <a-empty v-else description="Chưa có hình ảnh" />
          </a-card>
        </a-col>

        <a-col :xs="24" :xl="16">
          <a-card title="Chi tiết ca bệnh" class="surface-card">
            <a-tabs :tab-bar-gutter="20">
              <a-tab-pane key="overview" tab="Tổng quan">
                <a-descriptions :column="1" bordered>
                  <a-descriptions-item v-for="field in OVERVIEW_FIELDS" :key="field.key" :label="field.label">
                    <p class="pre-line">{{ caseData[field.key] || 'N/A' }}</p>
                  </a-descriptions-item>
                  <a-descriptions-item label="Hướng dẫn">
                    <RichTextContent :html="caseData.instruction" />
                  </a-descriptions-item>
                </a-descriptions>
              </a-tab-pane>
              <a-tab-pane key="clinical" tab="Lâm sàng">
                <ResultList kind="clinical" :language="caseData.language" :results="caseData.clinicalResult" />
              </a-tab-pane>
              <a-tab-pane key="paraclinical" tab="Cận lâm sàng">
                <ResultList kind="paraclinical" :language="caseData.language" :results="caseData.paraclinicalResult" />
              </a-tab-pane>
              <a-tab-pane key="diagnosis" tab="Chẩn đoán">
                <a-row :gutter="[16, 16]">
                  <a-col :xs="24" :md="12">
                    <a-card type="inner" title="Chẩn đoán cuối cùng" size="small">
                      <p v-if="caseData.finalDiagnosis?.name" class="pre-line">{{ caseData.finalDiagnosis.name }}</p>
                      <a-empty v-else description="Chưa có chẩn đoán cuối cùng" />
                    </a-card>
                  </a-col>
                  <a-col :xs="24" :md="12">
                    <a-card type="inner" title="Chẩn đoán phân biệt" size="small">
                      <a-empty v-if="!caseData.diffDiagnosis?.length" description="Chưa có chẩn đoán phân biệt" />
                      <p v-for="diagnosis in caseData.diffDiagnosis" v-else :key="diagnosis.id" class="diagnosis">
                        {{ diagnosis.name }}
                        <a-tag :color="diagnosis.score ? 'green' : 'orange'">
                          {{ diagnosis.score ? 'Tính điểm' : 'Không tính điểm' }}
                        </a-tag>
                      </p>
                    </a-card>
                  </a-col>
                </a-row>
              </a-tab-pane>
              <a-tab-pane key="treatment" tab="Điều trị">
                <p v-if="caseData.treatment?.treatmentNotes" class="pre-line">{{ caseData.treatment.treatmentNotes }}</p>
                <a-empty v-else description="Chưa có phương pháp điều trị" />
              </a-tab-pane>
              <a-tab-pane key="history" tab="Lịch sử">
                <a-timeline class="timeline">
                  <a-timeline-item color="green">
                    <p>Ca bệnh được tạo</p>
                    <small>{{ formatDateTime(caseData.createdAt) }} · Tạo bởi: {{ caseData.createdBy || 'N/A' }}</small>
                  </a-timeline-item>
                  <a-timeline-item v-if="caseData.updatedAt !== caseData.createdAt" color="blue">
                    <p>Cập nhật ca bệnh</p>
                    <small>{{ formatDateTime(caseData.updatedAt) }} · Cập nhật bởi: {{ caseData.updatedBy || 'N/A' }}</small>
                  </a-timeline-item>
                </a-timeline>
              </a-tab-pane>
            </a-tabs>
          </a-card>
        </a-col>
      </a-row>
      <AccessCodeModal
        :target="isCodeOpen ? caseData : null"
        @close="isCodeOpen = false"
        @saved="caseData.accessCode = $event"
      />
    </template>
  </a-spin>
</template>

<style scoped>
.page-header {
  padding: 0 0 var(--space);
}

.info-card {
  margin-bottom: 16px;
}

h3 {
  margin-bottom: 16px;
  color: var(--heading);
}

.diagnosis {
  margin-bottom: 8px;
}

.timeline {
  padding-top: 8px;
}
</style>
