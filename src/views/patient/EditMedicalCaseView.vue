<script setup lang="ts">
import { caseApi } from '@/api/cases'
import PageHeader from '@/components/common/PageHeader.vue'
import CaseNotFound from '@/components/patient/CaseNotFound.vue'
import EditDiagnosisTab from '@/components/patient/EditDiagnosisTab.vue'
import EditDiffDiagnosisTab from '@/components/patient/EditDiffDiagnosisTab.vue'
import EditProfileTab from '@/components/patient/EditProfileTab.vue'
import EditResultsTab from '@/components/patient/EditResultsTab.vue'
import { useCaseDetail } from '@/composables/useCaseDetail'
import { useCategories } from '@/composables/useCategories'
import { CASE_STATUSES } from '@/constants/case'
import { notifyError } from '@/utils/notify'

const props = defineProps<{ id: string }>()
const { caseData, loading, notFound } = useCaseDetail(props.id)
const categories = useCategories()

const refreshStatus = async () => {
  try {
    caseData.value!.status = (await caseApi.get(props.id)).status
  } catch (error) {
    notifyError(error, 'Lỗi khi tải trạng thái ca bệnh')
  }
}
</script>

<template>
  <CaseNotFound v-if="notFound" />
  <a-spin v-else :spinning="loading">
    <PageHeader :title="`Cập nhật ca bệnh #${id}`" description="Chỉnh sửa thông tin chi tiết ca bệnh">
      <template v-if="caseData" #tags>
        <a-tag :color="CASE_STATUSES[caseData.status]?.color">
          {{ CASE_STATUSES[caseData.status]?.text ?? caseData.status }}
        </a-tag>
      </template>
    </PageHeader>
    <a-tabs v-if="caseData" type="card">
      <a-tab-pane key="profile" tab="Thông tin cơ bản">
        <EditProfileTab :case-data="caseData" @saved="refreshStatus" />
      </a-tab-pane>
      <a-tab-pane key="clinical" tab="Khám lâm sàng">
        <EditResultsTab kind="clinical" :case-data="caseData" :categories="categories.clinical" />
      </a-tab-pane>
      <a-tab-pane key="paraclinical" tab="Khám cận lâm sàng">
        <EditResultsTab kind="paraclinical" :case-data="caseData" :categories="categories.paraclinical" />
      </a-tab-pane>
      <a-tab-pane key="differential" tab="Chẩn đoán phân biệt">
        <EditDiffDiagnosisTab :case-data="caseData" />
      </a-tab-pane>
      <a-tab-pane key="diagnosis" tab="Chẩn đoán">
        <EditDiagnosisTab :case-data="caseData" />
      </a-tab-pane>
    </a-tabs>
  </a-spin>
</template>
