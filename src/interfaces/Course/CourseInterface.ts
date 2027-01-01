import { StatusEnum } from "@/enum/StatusEnum"
import { type CatalogueSimpleResponse } from "../Catalogues/CataloguesInterface"
import { type AcademicCycleSimpleResponse } from "../AcademicCycle/AcademicCycleInterface"
import { type TeacherSimpleResponse } from "../Teacher/TeacherInterface"
import { type StudyPlanSubjectSimpleResponse } from "../StudyPlan/StudyPlanSubjectInterface"

//interfaz de request
export interface CourseRequest {
    valorityUnity: number,
    evaluationMode: string,
    label: string | null,
    recoveryPercentage: number | null,
    ability: number | null,
    courseTypeId: number | null,
    parentId: number | null,
    studyPlanSubjectId: number | null,
    academicCycleId: number | null,
    teacherId: number | null,
    subjectId: number | null,
    startDate: string,
    endDate: string,
}

//interfaz para response
export interface CourseResoponse {
    id: number,
    name: string,
    code: string,
    label: string | null,
    recoveryPercentage: number | null,
    evaluationMode: string | null,
    ability: number | null,
    teacherName: string,
    parentName: string | null,
    studyPlanSubjectName: string | null,
    courseTypeName: string,
    academicCycleName: string | null,
    subjectName: string,
    totalStudents: number,
    status: StatusEnum,
    year: number | null,
    valorityUnity: number,
    startDate: string,
    endDate: string
}

//interfaz para response simple
export interface CourseSimpleResponse {
    id: number,
    name: string,
    academicCycleId: number | null,
    code: string,
    status: StatusEnum,
    totalStudents: number,
    year: number | null
}

export interface CourseFullResponse {
    id: number,
    name: string,
    code: string,
    label: string | null,
    recoveryPercentage: number | null,
    evaluationMode: string | null,
    ability: number | null,
    teacher: TeacherSimpleResponse,
    academicCycle: AcademicCycleSimpleResponse | null,
    studyPlanSubject: StudyPlanSubjectSimpleResponse | null,
    courseType: CatalogueSimpleResponse,
    parentCourse: CourseSimpleResponse | null,
    subject: CatalogueSimpleResponse,
    totalStudents: number,
    availableSlots: number,
    evaluatedPercentage: number,
    status: StatusEnum,
    year: number | null,
    valorityUnity: number,
    startDate: string,
    endDate: string
}

export interface CourseEditResponse extends CourseRequest {
    id: number;
}


export interface CourseTableRow {
    id: number,
    name: string,
    code: string,
    courseTypeName: string,
    recoveryPercentage: number | null,
    academicCycleName: string | null,
    teacherName: string,
    subjectName: string,
    totalStudents: number,
    status: StatusEnum,
    year: number | null,
    actions?: string
}