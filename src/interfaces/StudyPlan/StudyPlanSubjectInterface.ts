//interfaz de request
export interface StudyPlanSubjectRequest {
    creditUnits: number | null;      //opcional en el backend (>= 0)
    weeklyHours: number | null;      //opcional en el backend (>= 0)
    isMandatory: boolean;
    sortOrder: number;               //mínimo 1
    studyPlanId: number;
    degreeId: number;
    subjectId: number;
    courseTypeId: number;
    periodSchemeId: number | null;   //null = se hereda el esquema del plan de estudios
}

//interfaz para response (listado paginado y GET /:id)
export interface StudyPlanSubjectResponse {
    id: number;
    creditUnits: number | null;
    weeklyHours: number | null;
    isMandatory: boolean;
    sortOrder: number;
    createdAt: string;
    studyPlanName: string;
    degreeName: string;
    subjectName: string;
    subjectCode: string;
    courseTypeName: string;
    periodSchemeName: string | null;
}

//GET /edit/:id: los mismos campos del request más el id
export interface StudyPlanSubjectEditResponse extends StudyPlanSubjectRequest {
    id: number;
}

//GET /all (selects): materias de un plan, ya ordenadas por currículo
export interface StudyPlanSubjectSimpleResponse {
    id: number;
    sortOrder: number;
    subjectId: number;
    subjectName: string;
    degreeId: number;
    degreeName: string;
}

//filtros que acepta GET /study-plan-subjects (todos opcionales)
export interface StudyPlanSubjectFilters {
    search?: string;
    studyPlanId?: number;
    degreeId?: number;
    fromDate?: string;   //yyyy-MM-dd
    toDate?: string;     //yyyy-MM-dd
}

export interface StudyPlanSubjectTableRow extends StudyPlanSubjectResponse {
    actions?: string;
}
