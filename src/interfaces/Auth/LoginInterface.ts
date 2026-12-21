import type { userTenantSummaryDTO } from '@/interfaces/templates/TenantInterface';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface GlobalUser {
    id: number;
    email: string;
}

export interface LoginResponse {
    token: string;
    tokenType: string;
    expiresInMs: number;
    user: GlobalUser;
    firstLogin: boolean;
    currentAccess: userTenantSummaryDTO | null;
    accesses: userTenantSummaryDTO[];
}

export interface SwitchTenantRequest {
    accessId: number;
}

export interface JwtPayload{
    sub: string;
    iss: string;
    iat: number;
    exp: number;
    permissions: string[];
    tenantId: number;
    role: string;
    uid: number;
}

export interface AuthUser extends GlobalUser {
    role: string;
    permissions: string[];
    tenantId: number;
}