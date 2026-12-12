export interface StudyPlanRequest {
    name: string;
    version: string;
    effectiveFrom: string;
    effectiveTo: string | null;     // null = el plan sigue vigente
    educationLevelId: number;
    periodSchemeId: number | null;  // null = se usa el esquema del nivel educativo
}

export interface StudyPlanResponse {
    id: number;
    name: string;
    version: string;
    effectiveFrom: string;
    effectiveTo: string | null;
    createdAt: string;
    educationLevelName: string;
    periodSchemeName: string | null;
}

export interface StudyPlanEditResponse extends StudyPlanRequest {
    id: number;
    createdAt: string;
}

export interface StudyPlanSimpleResponse {
    id: number;
    name: string;
    version: string;
    educationLevelId: number;
}

export interface StudyPlanTableRow extends StudyPlanResponse {
    validity?: string;
    actions?: string;
}
