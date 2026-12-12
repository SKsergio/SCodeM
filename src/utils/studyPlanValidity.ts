// estado de vigencia de un plan de estudios a partir de sus fechas (formato yyyy-MM-dd)
export type StudyPlanValidity = 'current' | 'upcoming' | 'expired'

const todayLocal = (): string => {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const getStudyPlanValidity = (effectiveFrom: string, effectiveTo: string | null): StudyPlanValidity => {
    const today = todayLocal()
    if (effectiveFrom > today) return 'upcoming'
    if (effectiveTo && effectiveTo < today) return 'expired'
    return 'current'
}

export const STUDY_PLAN_VALIDITY_LABEL: Record<StudyPlanValidity, string> = {
    current: 'Vigente',
    upcoming: 'Próximo',
    expired: 'Vencido',
}
