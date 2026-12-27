import { StatusEnum } from "@/enum/StatusEnum"
import { type CatalogueSimpleResponse } from "../Catalogues/CataloguesInterface"
import { type TeacherSimpleResponse } from "../Teacher/TeacherInterface"
import { type StudyPlanSimpleResponse } from "../StudyPlan/StudyPlanInterface"

//interfaz de request
export interface AcademicCycleRequest {
    ability: number,
    startDate: string;
    endDate: string;
    degreeId: number | null,
    tutorId: number | null,
    sectionId: number | null,
    studyPlanId: number | null      // obligatorio solo si el nivel del grado usa planes de estudio
}

//interfaz para response
export interface AcademicCycleResponse{
    id:number,
    ability: number,
    year: number,
    startDate: string;
    endDate: string;
    fullName: string,
    code: string,
    status: StatusEnum,
    sectionName: string,
    degreeName: string,
    tutorName: string,
    studyPlanName: string | null    // ej. "Básica (2027)"
}

//interfaz para rango de fechas
export interface AcademicCycleDateRangeResponse{
    startDate: string;
    endDate: string;
}

export interface AcademicCycleSimpleResponse extends Omit<AcademicCycleResponse, "ability, year">{
}

export interface AcademicCycleFullResponse{
    id:number,
    ability: number,
    totalStudents: number,
    code: string,
    availableSlots: number
    year: number,
    startDate: string;
    endDate: string;
    section: CatalogueSimpleResponse,
    degree: CatalogueSimpleResponse,
    tutor: TeacherSimpleResponse,
    studyPlan: StudyPlanSimpleResponse | null
}

export interface AcademicCycleEditResponse extends AcademicCycleRequest{
    id: number; 
}

export interface AcademicCycleTableRow extends Omit<AcademicCycleResponse, "sectionName, degreeName">{
    actions?: string; 
}

//docente de una materia del plan al generar la estructura del ciclo
export interface SubjectTeacher {
    studyPlanSubjectId: number,
    teacherId: number
}

//POST /:id/generate-structure: las materias que no vengan en la lista quedan a cargo del tutor
export interface GenerateStructureRequest {
    teachers: SubjectTeacher[]
}

export interface GeneratedSubjectResult {
    studyPlanSubjectId: number,
    subjectName: string,
    courseId: number | null,        // null en las materias omitidas
    detail: string
}

export interface GenerateStructureResponse {
    coursesCreated: number,
    periodsCreated: number,
    createdCourses: GeneratedSubjectResult[],
    skippedSubjects: GeneratedSubjectResult[]
}

//ciclo que usa un plan, con lo que ya se generó en él
export interface PlanCycle extends AcademicCycleResponse {
    generatedSubjects: number       // materias de la malla que ya tienen curso
}
