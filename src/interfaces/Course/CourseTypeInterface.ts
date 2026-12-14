//interfaz de request (el backend guarda name, code y defaultEvaluationMode en mayúsculas)
export interface CourseTypeRequest {
    name: string;
    code: string;
    requireCycle: boolean;
    isReinforcement: boolean;
    defaultEvaluationMode: string;
    issuesCertificate: boolean;
}

//interfaz para response (GET /:id también devuelve esta forma, no hay endpoint /edit)
export interface CourseTypeResponse extends CourseTypeRequest {
    id: number;
    createdAt: string;
}

export interface CourseTypeTableRow extends CourseTypeResponse {
    actions?: string;
}
