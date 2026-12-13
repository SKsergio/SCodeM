import { StatusEnum } from "@/enum/StatusEnum"
import { type CatalogueSimpleResponse } from "../Catalogues/CataloguesInterface"
import { type AcademicCycleSimpleResponse } from "../AcademicCycle/AcademicCycleInterface"
import { type TeacherSimpleResponse } from "../Teacher/TeacherInterface"

//interfaz de request
export interface CourseRequest {
    valorityUnity: number,
    academicCycleId: number | null,
    teacherId: number | null,
    subjectId: number | null,
    startDate: string,
    endDate: string,
}

//interfaz para response
export interface CourseResoponse{
    id:number,
    name: string,
    code: string,
    teacherName: string,
    academicCycleName: string,
    subjectName: string,
    totalStudents: number,
    status: StatusEnum,
    year:number,
    valorityUnity: number,
    startDate: string,
    endDate: string
}

//interfaz para response simple
export interface CourseSimpleResponse extends Omit<CourseResoponse, "teacherName, academicCycleName, subjectName, startDate, endDate, valorityUnity">{
    academicCycleId: number | null,
}

export interface CourseFullResponse{
    id:number,
    name: string,
    code: string,
    teacher: TeacherSimpleResponse,
    academicCycle: AcademicCycleSimpleResponse,
    subject: CatalogueSimpleResponse,
    totalStudents: number,
    availableSlots: number,
    evaluatedPercentage: number,
    status: StatusEnum,
    year:number,
    valorityUnity: number,
    startDate: string,
    endDate: string
}

export interface CourseEditResponse extends CourseRequest{
    id: number;
}


export interface CourseTableRow{
    id:number,
    name: string,
    code: string,
    teacherName: string,
    subjectName: string,
    totalStudents: number,
    status: StatusEnum,
    year:number,
    actions?: string
}