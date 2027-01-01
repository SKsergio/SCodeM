import { Gender } from "@/enum/GenderEnum";

export interface InstitutionarPersonInterface {
    readonly id: number,
    personId: number,
    address: string,
    phoneNumber: string,
    email: string,
    gender: Gender
    birthDate: string,
}

// Tipo de perfil que puede tener una persona dentro de un colegio
export type PersonProfileType = 'teacher' | 'manager' | 'student';

// Campo común de los formularios de alta (docente, encargado, estudiante): persona ya registrada
// a la que se le agrega el perfil. Sin él, el backend crea una persona nueva y la foto es obligatoria.
export interface PersonProfileRequest {
    personId?: number | null,
}

// GET core/people/search: persona ya registrada en el colegio y los perfiles que tiene.
export interface PersonSearchResponse {
    readonly id: number,
    fullName: string,
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    dui: string | null,
    email: string | null,
    phoneNumber: string,
    address: string | null,
    gender: Gender,
    birthDate: string,
    routePhoto: string | null,
    teacherId: number | null,
    managerId: number | null,
    studentId: number | null,
}

export interface PersonFormData extends Omit<InstitutionarPersonInterface, 'id' | 'personId'>, PersonProfileRequest {
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    photo: File | null,
    dui?: string,
}
