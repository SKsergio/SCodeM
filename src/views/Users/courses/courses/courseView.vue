<template>
    <div class="conatiner__data_load">

        <!-- cabecera -->
        <HeaderComponent
            :show-add="true"
            :title="'Cursos'"
            @open-modal="handleCreate()">
        </HeaderComponent>


        <!-- contendedor -->
        <slideCourse
            @edit="handleEdit"
            @delete="handleDelete"
            @toggle-status="handleStatus">
        </slideCourse>

        <!-- modal de editar y crear -->
        <ModalCrearEditar
            v-model="isModalOpen" 
            @emitido="fetchAll()" 
            :course="requestCourseData"
            :academic-cycle="academicCycleList"
            :course-types="courseTypeList"
            :teachers="teacherList"
            :subjects="subjectList">
        </ModalCrearEditar>
    </div>
</template>

<script lang="ts" setup>
    import { onMounted, ref, provide } from 'vue';
    import { useCourse } from '@/composables/useCourse';
    import { useCatalogue } from '@/composables/useCatalogue';
    import { useCourseType } from '@/composables/useCourseType';
    import { useTeachers } from '@/composables/useTeachers';
    import { useAcademicCycle } from '@/composables/useAcademicCycle';
    import ModalCrearEditar from './components/modalCrearEditar.vue';
    import HeaderComponent from '@/components/templates/HeaderComponent.vue';
    import slideCourse from './components/slideCourse.vue';
    import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
    import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';
    import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
    import { type CourseEditResponse } from '@/interfaces/Course/CourseInterface';
    import { type CourseTypeResponse } from '@/interfaces/Course/CourseTypeInterface';
    import { type AcademicCycleSimpleResponse } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
    import { StatusEnum } from '@/enum/StatusEnum';
    import { type statusRequest } from '@/interfaces/StatusRequest';
    import { CloseRecordAlert } from '@/components/alerts/CloseRecord';
    import { OpenRecordAlert } from '@/components/alerts/OpenRecord';
    import { ErrorAlert } from '@/components/alerts/ErrorAlert.js';
    import { type ApiError } from '@/interfaces/ApiError.js';

    const isModalOpen = ref(false);
    const courseState = useCourse();
    const requestCourseData = ref<CourseEditResponse>();

    //servicios para selects
    const academicCycleService = useAcademicCycle();
    const courseTypeService = useCourseType();
    const tutorsService = useTeachers();
    const subjectsService = useCatalogue<CatalogueSimpleResponse>("subjects");

    //selects
    const academicCycleList = ref<AcademicCycleSimpleResponse[]>([]);
    const courseTypeList = ref<CourseTypeResponse[]>([]);
    const teacherList = ref<TeacherSimpleResponse[]>([]);
    const subjectList = ref<CatalogueSimpleResponse[]>([]);


    provide("courseContext", courseState);
    const { fetchAll, deleteRecord, getOntetoEdit, changeStatus} = courseState

    const handleCreate = () => {
        requestCourseData.value = undefined;

        // 2. Ahora sí, abrimos el modal
        isModalOpen.value = true;
    }


    //manejar edicion
    const handleEdit = async(id:number)=> {
        try {
            const data = await getOntetoEdit(id);
            requestCourseData.value = data;
            
            isModalOpen.value = true;
        } catch (error) {
            console.error("No se pudo cargar la información para editar");
            console.error(error);
        }
    }

    //manjear eliminacion
    const handleDelete = async(id:number) =>{
        try {
            ShowDeleteAlert(()=>deleteRecord(id));
        } catch (error) {
            console.error("No se pudo eliminar el curso");
            console.error(error);
        }
    }

    //manjear abriri y cerrar periodos
    const handleStatus = async (id: number, oldStatus: StatusEnum) => {
        const statusIntitial =():statusRequest =>({
            newStatus: null as unknown as StatusEnum
        });

        if (oldStatus == StatusEnum.OPEN) {
            const newStatus = statusIntitial()
            newStatus.newStatus = StatusEnum.CLOSED
            CloseRecordAlert(()=>changeStatus(id, newStatus), "Curso", "Se cerraran todos sus periodos y evaluaciones. Los pesos de los periodos deben sumar 100% y las evaluaciones de cada periodo tambien.")
        }else if(oldStatus == StatusEnum.CLOSED){
            const newStatus = statusIntitial()
            newStatus.newStatus = StatusEnum.OPEN
            OpenRecordAlert(()=>changeStatus(id, newStatus), "Curso", "Si el curso pertenece a un ciclo, este debe estar abierto para poder reabrirlo.")
        }
    }

    onMounted(async () => {
        try {
            await fetchAll();
            const [academicCycles, courseTypes, teachers, subjects] = await Promise.all([
                academicCycleService.getSelects(),
                courseTypeService.getAllWithRules(),
                tutorsService.getSelects(),
                subjectsService.getSelects(),
            ])

            academicCycleList.value = academicCycles;
            courseTypeList.value = courseTypes;
            teacherList.value = teachers;
            subjectList.value = subjects;

        } catch (e) {
            ErrorAlert(e as ApiError);
        }
    })
</script>

<style scoped>
.table__container {
    background: var(--color-third);
    display: flex;
    padding: 40px;
    border-radius: 25px 5px 25px 5px;
}

.img_file {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
}
</style>

