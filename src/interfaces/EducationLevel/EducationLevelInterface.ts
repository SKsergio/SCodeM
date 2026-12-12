export interface EducationLevelRequest {
    name: string;
    code: string;
    usesStudyPlan: boolean;
    periodSchemeId: number;
}

export interface EducationLevelResponse {
    id: number;
    name: string;
    code: string;
    createdAt: string;
    usesStudyPlan: boolean;
    periodSchemeName: string;
}

export interface EducationLevelEditResponse extends EducationLevelRequest {
    id: number;
    createdAt: string;
}

export interface EducationLevelTableRow extends EducationLevelResponse {
    actions?: string;
}
