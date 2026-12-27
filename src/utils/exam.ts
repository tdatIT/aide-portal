import type { ExamSession } from '@/types'
import { formatDateTime } from './date'

const STATUSES = {
  in_progress: { color: 'blue', text: 'Đang thực hiện' },
  expired: { color: 'red', text: 'Hết hạn' },
  completed: { color: 'green', text: 'Hoàn thành' }
}

export const getExamStatus = ({ finishedAt, expiresAt }: ExamSession) => {
  if (finishedAt) return STATUSES.completed
  return new Date(expiresAt) < new Date() ? STATUSES.expired : STATUSES.in_progress
}

export const getOverallScore = (exam: ExamSession) =>
  exam.commScore * 0.25 +
  exam.clinicalSelectScore * 0.25 +
  exam.diffDiagScore * 0.25 +
  exam.finalDiagScore * 0.125 +
  exam.treatmentScore * 0.125

const EXPORT_COLUMNS: { header: string; width: number; value: (exam: ExamSession, index: number) => string | number }[] = [
  { header: 'STT', width: 5, value: (_, index) => index + 1 },
  { header: 'Session ID', width: 15, value: exam => exam.sessId },
  { header: 'Patient ID', width: 12, value: exam => exam.patientId },
  { header: 'Email', width: 25, value: exam => exam.username || 'N/A' },
  { header: 'Thời gian bắt đầu', width: 18, value: exam => formatDateTime(exam.startedAt) },
  { header: 'Thời gian hết hạn', width: 18, value: exam => formatDateTime(exam.expiresAt) },
  { header: 'Thời gian hoàn thành', width: 18, value: exam => formatDateTime(exam.finishedAt, 'Chưa hoàn thành') },
  { header: 'Trạng thái', width: 15, value: exam => getExamStatus(exam).text },
  { header: 'Điểm giao tiếp', width: 15, value: exam => exam.commScore },
  { header: 'Điểm lâm sàng/cận lâm sàng', width: 20, value: exam => exam.clinicalSelectScore },
  { header: 'Điểm chẩn đoán phân biệt', width: 20, value: exam => exam.diffDiagScore },
  { header: 'Điểm chẩn đoán cuối', width: 18, value: exam => exam.finalDiagScore },
  { header: 'Điểm điều trị', width: 15, value: exam => exam.treatmentScore },
  { header: 'Điểm tổng', width: 12, value: exam => Number(getOverallScore(exam).toFixed(2)) },
  { header: 'Thời gian tạo', width: 18, value: exam => formatDateTime(exam.createdAt) }
]

export const exportExams = async (exams: ExamSession[], fileName: string) => {
  const { default: writeXlsxFile } = await import('write-excel-file/browser')
  const headers = EXPORT_COLUMNS.map(({ header }) => ({ value: header, fontWeight: 'bold' as const }))
  const rows = exams.map((exam, index) => EXPORT_COLUMNS.map(column => ({ value: column.value(exam, index) })))
  await writeXlsxFile([headers, ...rows], {
    columns: EXPORT_COLUMNS.map(({ width }) => ({ width })),
    sheet: 'Exam Executions'
  }).toFile(fileName)
}
