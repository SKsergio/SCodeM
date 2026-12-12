export interface DegreeRequest {
    name: string;
    code: string;
    educationLevelId: number;
}

export interface DegreeResponse {
    id: number;
    name: string;
    code: string;
    createdAt: string;
    educationLevelName: string;
}

export interface DegreeEditResponse extends DegreeRequest {
    id: number;
    createdAt: string;
}

export interface DegreeTableRow extends DegreeResponse {
    actions?: string;
}
