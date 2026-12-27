const normalizeText = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLowerCase()

export const matchesSearch = (search: string, ...fields: (string | null | undefined)[]) => {
  const term = normalizeText(search.trim())
  return fields.some(field => normalizeText(field ?? '').includes(term))
}
