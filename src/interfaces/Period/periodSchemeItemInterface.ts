export interface PeriodSchemeItemRequest{
    name: string;
    weight: number;
    sortOrder: number;
    periodSchemeId: number;
}

export interface PeriodSchemeItemResponse{ 
    id: number;
    name: string;
    weight: number;
    sortOrder: number;
    createdAt: string;
    periodSchemeNames: string;
}

export interface PeriodSchemaItemSimpleResponse {
    id: number;
    name: string;
    weight: number;
    sortOrder: number;
    periodSchemeId: number;
}

export interface PeriodTableRow extends PeriodSchemeItemResponse {
    actions?: string;
}
