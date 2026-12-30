const at = (day: number) => `2026-12-${String(day).padStart(2, '0')}T02:00:00Z`

const category = (id: number, nameVi: string, nameEn: string) => ({
  id, nameVi, nameEn, description: `Mô tả ${nameVi}`, createdAt: at(id), updatedAt: at(id)
})

const listCase = (id: number, name: string, language: string, status: string, requestCount: number) => ({
  id, name, language, status, requestCount, gender: 'MALE', age: 40,
  createdAt: at(id), updatedAt: at(id), updatedBy: 'system', images: null, deletedAt: undefined as string | undefined, accessCode: ''
})

export const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

export const createDatabase = () => ({
  roles: [
    { id: 11, name: 'ROLE_ADMIN', description: 'Quản trị viên' },
    { id: 12, name: 'ROLE_USER', description: 'Người dùng' }
  ],
  users: Array.from({ length: 23 }, (_, index) => ({
    id: `19494316463274106${String(index + 10)}`,
    username: `user${index + 1}`,
    fullname: `Người Dùng ${index + 1}`,
    email: `user${index + 1}@example.test`,
    isActive: index % 5 !== 0,
    createdAt: at(1),
    updatedAt: at(1),
    roles: [{ id: 12, name: 'ROLE_USER', description: 'Người dùng' }]
  })),
  categories: {
    clinical: [
      category(1, 'Khám ngoài mặt', 'Extraoral exam'),
      category(2, 'Khám trong miệng', 'Intraoral exam')
    ],
    paraclinical: [category(3, 'X-quang quanh chóp', 'Periapical X-ray'), category(4, 'Công thức máu', 'Blood count')]
  },
  cases: [
    listCase(1, 'Đau răng hàm dưới', 'vi', 'VISIBLE', 9),
    listCase(2, 'Swollen gum', 'en', 'HIDDEN', 3),
    ...Array.from({ length: 10 }, (_, index) => listCase(index + 3, `Ca mẫu ${index + 3}`, 'vi', 'VISIBLE', index + 10))
  ],
  detail: {
    ...listCase(1, 'Đau răng hàm dưới', 'vi', 'VISIBLE', 9),
    occupation: 'Giáo viên',
    reasonForVisit: 'Đau nhức',
    medicalHistory: 'Không',
    dentalHistory: 'Trám răng',
    clinicalHistory: 'Đau 3 ngày',
    aiContext: 'Bối cảnh AI',
    instruction: '<p>Đọc kỹ hồ sơ</p><ul><li>Bước một</li></ul>',
    createdBy: 'admin',
    updatedBy: 'admin',
    images: [{ id: 501, url: PIXEL }],
    clinicalResult: [
      { id: 61, clinicalCateId: 1, testNameVi: 'Khám ngoài mặt', testNameEn: 'Extraoral exam', textResult: 'Sưng nhẹ', notes: 'Ghi chú cũ', images: [{ id: 502, url: PIXEL }] },
      { id: 62, clinicalCateId: 2, testNameVi: 'Khám trong miệng', testNameEn: 'Intraoral exam', textResult: 'Sâu răng 36', notes: '' }
    ],
    paraclinicalResult: [
      { id: 71, paraclinicalCateId: 3, testNameVi: 'X-quang quanh chóp', testNameEn: 'Periapical X-ray', textResult: 'Thấu quang', notes: 'Phim cũ', score: true }
    ],
    diffDiagnosis: [{ id: 81, name: 'Viêm tủy', score: true }],
    finalDiagnosis: { name: 'Viêm tủy không hồi phục' },
    treatment: { treatmentNotes: 'Nội nha' }
  } as Record<string, any>,
  exams: Array.from({ length: 32 }, (_, index) => ({
    sessId: `SESS-${index + 1}`,
    patientId: 1,
    userId: '1',
    username: `student${index + 1}@example.test`,
    startedAt: at(20),
    expiresAt: at(21),
    finishedAt: index % 2 === 0 ? at(20) : null,
    commScore: 80, clinicalSelectScore: 60, diffDiagScore: 40, finalDiagScore: 80, treatmentScore: 40,
    aiFeedback: null,
    selectionFeedback: null,
    createdAt: at(20),
    updatedAt: at(20)
  })),
  examStats: [
    { date: '2026-12-27T00:00:00Z', totalCount: 5, completedCount: 2, processingCount: 3, expiredCount: 1 },
    { date: '2026-12-25T00:00:00Z', totalCount: 4, completedCount: 4, processingCount: 0, expiredCount: 0 }
  ] as Record<string, unknown>[] | null
})

export type Database = ReturnType<typeof createDatabase>
