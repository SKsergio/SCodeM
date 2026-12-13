<template>
    <div class="conatiner__data_load">
        <div class="loadeer_container" v-if="loading">
            <Load2Component></Load2Component>
        </div>

        <HeaderDetailComponent :title="'Enrollment Students in Degrees'"></HeaderDetailComponent>

        <div class="info_preview">
            <button @click="returnPage()">Regresar</button>
            <article class="sct_detail">
                <h2>Total Students: {{ detailDegree.totalStudents }}</h2>
                <h2>year: {{ detailDegree.year }}</h2>
            </article>
        </div>

        <slideEnrollmentDegree :alumnos-pre-inscritos="alumnosPreInscritos" :fetch-students="fetchStudentsForSelect"
            @add-student="handleAddStudent" @remove-student="handleRemoveStudent"
            @generate-enrollment="sendData" @delete="handleDelete"></slideEnrollmentDegree>
    </div>
</template>

<script lang="ts" setup>
    import { onMounted, ref, provide } from 'vue';
    import { useRoute } from 'vue-router';
    import { useRouter } from 'vue-router';
    import HeaderDetailComponent from '@/components/templates/HeaderDetailComponent.vue';
    import { useEnrollmentDegrees } from '@/composables/useEnrollmentDegree';
    import Load2Component from '@/components/loaders/Load2Component.vue';
    import { useAcademicCycle } from '@/composables/useAcademicCycle';
    import { type AcademicCycleFullResponse } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
    import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
    import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';
    import slideEnrollmentDegree from './components/slideEnrollmentDegree.vue';

    // IMPORTAMOS EL SERVICIO DE ESTUDIANTES AQUÍ EN EL PADRE
    import { useStudents } from '@/composables/useStudent';
    import { type StudentSimpleResponse } from '@/interfaces/students/studentInterface';
    import { type BatchEnrollmentRequestDTO } from '@/interfaces/EnrollmentDegree/EnrollmentDegreeInterface';
    import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
    import { ShowCreateAlert } from '@/components/alerts/createAlert';

    const router = useRouter();
    const route = useRoute();
    const currentDetailId = ref<number | null>();
    const idFormUrl = route.query.detailId;

    const getInitialAcademicCycle = (): AcademicCycleFullResponse => ({
        id: null as unknown as number,
        ability: null as unknown as number,
        totalStudents: 0,
        code: '',
        availableSlots: 0,
        year: 0,
        startDate: '',
        endDate: '',
        section: null as unknown as CatalogueSimpleResponse,
        degree: null as unknown as CatalogueSimpleResponse,
        tutor: null as unknown as TeacherSimpleResponse,
        studyPlan: null
    })

    const enrollmentState = useEnrollmentDegrees();
    const academicCycle = useAcademicCycle();

    // Instanciamos el servicio de estudiantes
    const { getSelects } = useStudents();
    const { getDetail } = academicCycle;

    provide("enrollmentContext", enrollmentState);
    const { loading, fetcByGradeId, createBatchEnrolls, deleteSpecificRecord } = enrollmentState

    const detailDegree = ref<AcademicCycleFullResponse>(getInitialAcademicCycle());
    const alumnosPreInscritos = ref<StudentSimpleResponse[]>([]);

    // Función asíncrona que usará el Multiselect en el hijo
    const fetchStudentsForSelect = async (query: string) => {
        if (!query) return []; 
        try {
            const students = await getSelects({ search: query });
            return students.map(s => ({
                value: s.id,
                label: s.fullName,
                originalData: s
            }));
        } catch (e) {
            console.error("Error buscando alumnos", e);
            return [];
        }
    };

    const handleAddStudent = (student: StudentSimpleResponse) => {
        const exists = alumnosPreInscritos.value.some(s => s.id === student.id);
        if (!exists) {
            alumnosPreInscritos.value.push(student);
        }
    };

    const handleRemoveStudent = (studentId: number) => {
        alumnosPreInscritos.value = alumnosPreInscritos.value.filter(s => s.id !== studentId);
    };

    const sendData = async ()=>{
        const ok = await ShowCreateAlert(()=> handleGenerateEnrollment());
        if(ok){
            console.log("Generando inscripciones...");  
        }
    }

    const handleGenerateEnrollment = async () => {
        const ids_studenrs: number[] = alumnosPreInscritos.value.map(st => st.id)
        const payload: BatchEnrollmentRequestDTO = {
            academicCycleId: detailDegree.value.id,
            studentIds: ids_studenrs
        }
        try {
            await createBatchEnrolls(payload);
            loadDetail();
            alumnosPreInscritos.value = []
        } catch (error) {
            console.log(error);
            throw error;
        }
        console.log("Alumnos listos para inscribir:", alumnosPreInscritos.value);
    };

    const handleDelete = async (id: number) => {
        try {
            if (currentDetailId.value) {
                ShowDeleteAlert(() => deleteSpecificRecord(id, currentDetailId.value as number));
                loadDetail();
            }
        } catch (error) {
            console.error("No se pudo eliminar el curso");
            console.error(error);
        }
    }

    function returnPage() {
        router.push({
            name: 'AcademicCycleMagnament', 
        });
    }

    onMounted(async () => {
        try {
           loadDetail();
        } catch (e) {
            console.error('Falló la carga inicial', e);
        }
    })

    const loadDetail = async () => {
        if (idFormUrl) {
            currentDetailId.value = Number(idFormUrl);
            detailDegree.value = await getDetail(currentDetailId.value);
            await fetcByGradeId(currentDetailId.value);
        } else {
            console.warn("No se proporcionó ningún ID para las inscripciones.");
        }
    }
</script>
<style scoped>
.table__container {
    background: var(--color-third);
    display: flex;
    border-radius: 25px 5px 25px 5px;
}
.info_preview{
    font-family: var(--font-v2);
}
.img_file {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
}

.info_preview {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    width: 90%;
    margin: 0 auto;
    padding: 10px;
}

.sct_detail {
    display: flex;
    flex-direction: row;
    gap: 20px;
    justify-content: center;
    align-items: center;
}
</style>
