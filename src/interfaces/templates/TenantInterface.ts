export interface TenantResponse {
    id: number;
    name: string;
    nit: string;
    nrc: string;
    legalName: string;
    address: string;
    domainOrSlug?: string;
}

export interface TenantRequest{
    name: string;
    nit:string;
    nrc:string;
    legalName: string;
    address:string
}

export interface TenantSimpleResponse{
    id:number
    name:string
    nit:string
}

// Una membresía del usuario (colegio + rol). El accessId es lo que se manda a auth/switch-tenant.
export interface userTenantSummaryDTO{
    accessId: number,
    tenantId: number,
    tenantName: string,
    roleName:string
}
   
