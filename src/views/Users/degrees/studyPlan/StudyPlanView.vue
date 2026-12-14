<template>
    <div class="conatiner__data_load">

        <!-- cabecera -->
        <HeaderComponent :show-add="true" :title="'Planes de Estudio'" @open-modal="handleCreate()">
        </HeaderComponent>

        <!-- contenedor -->
        <slideStudyPlans :education-levels="allLevels" @edit="handleEdit" @delete="handleDelete"
            @subjects="handleSubjects">
        </slideStudyPlans>

        <!-- modal de editar y crear -->
        <modalCrearEditar v-model="isModalOpen" :plan="requestPlanData" :education-levels="studyPlanLevels"
            :period-schemes="periodSchemeList">
        </modalCrearEditar>

        <!-- materias del plan (malla curricular) -->
        <modalPlanSubjects v-model="isSubjectsOpen" :plan="subjectsPlan" :period-schemes="periodSchemeList">
        </modalPlanSubjects>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, provide, ref } from 'vue';
import slideStudyPlans from './components/slideStudyPlans.vue';
import modalCrearEditar from './components/modalCrearEditar.vue';
import modalPlanSubjects from './components/modalPlanSubjects.vue';
import HeaderComponent from '@/components/templates/HeaderComponent.vue';
import { useStudyPlan } from '@/composables/useStudyPlan';
import { useEducationLevel } from '@/composables/useEducationLevel';
import { useCatalogue } from '@/composables/useCatalogue';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type StudyPlanEditResponse, type StudyPlanResponse } from '@/interfaces/StudyPlan/StudyPlanInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';

const isModalOpen = ref(false);
const planState = useStudyPlan();
const requestPlanData = ref<StudyPlanEditResponse | null>(null);

//proveemos el estado a los hijos
provide("studyPlanContext", planState);
const { fetchAll, getOntetoEdit, deleteRecord } = planState;

//selects: todos los niveles para el filtro, solo los que usan plan para el modal
const { getSelects: getEducationLevels } = useEducationLevel();
const { getSelects: getPeriodSchemes } = useCatalogue<CatalogueSimpleResponse>('period-schemes');
const allLevels = ref<CatalogueSimpleResponse[]>([]);
const studyPlanLevels = ref<CatalogueSimpleResponse[]>([]);
const periodSchemeList = ref<CatalogueSimpleResponse[]>([]);

const handleCreate = () => {
    requestPlanData.value = null;
    isModalOpen.value = true;
}

const handleEdit = async (id: number) => {
    try {
        requestPlanData.value = await getOntetoEdit(id);
        isModalOpen.value = true;
    } catch (error) {
        console.error("No se pudo cargar la información para editar", error);
        ErrorAlert(error as ApiError);
    }
}

const handleDelete = (id: number) => {
    ShowDeleteAlert(() => deleteRecord(id));
}

//materias del plan
const isSubjectsOpen = ref(false);
const subjectsPlan = ref<StudyPlanResponse | null>(null);

const handleSubjects = (plan: StudyPlanResponse) => {
    subjectsPlan.value = plan;
    isSubjectsOpen.value = true;
}

onMounted(async () => {
    const results = await Promise.allSettled([
        fetchAll(),
        getEducationLevels(),
        getEducationLevels(true),
        getPeriodSchemes(),
    ]);
    const [, levels, planLevels, schemes] = results;

    if (levels.status === 'fulfilled') allLevels.value = levels.value;
    if (planLevels.status === 'fulfilled') studyPlanLevels.value = planLevels.value;
    if (schemes.status === 'fulfilled') periodSchemeList.value = schemes.value;

    const failed = results.find(r => r.status === 'rejected');
    if (failed) ErrorAlert(failed.reason as ApiError);
})
</script>
