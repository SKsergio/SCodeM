<template>
    <div class="conatiner__data_load">

        <!-- cabecera -->
        <HeaderComponent :show-add="true" :title="'Grados'" @open-modal="handleCreate()">
        </HeaderComponent>

        <!-- contenedor -->
        <slideDegrees :education-levels="educationLevelList" @edit="handleEdit" @delete="handleDelete">
        </slideDegrees>

        <!-- modal de editar y crear -->
        <modalCrearEditar v-model="isModalOpen" :education-levels="educationLevelList" :degree="requestDegreeData">
        </modalCrearEditar>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, provide, ref } from 'vue';
import slideDegrees from './components/slideDegrees.vue';
import modalCrearEditar from './components/modalCrearEditar.vue';
import HeaderComponent from '@/components/templates/HeaderComponent.vue';
import { useDegree } from '@/composables/useDegree';
import { useEducationLevel } from '@/composables/useEducationLevel';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type DegreeEditResponse } from '@/interfaces/Degree/DegreeInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';

const isModalOpen = ref(false);
const degreeState = useDegree();
const requestDegreeData = ref<DegreeEditResponse | null>(null);

//proveemos el estado a los hijos
provide("degreeContext", degreeState);
const { fetchAll, getOntetoEdit, deleteRecord } = degreeState;

//niveles educativos para el select del modal y el filtro
const { getSelects: getEducationLevels } = useEducationLevel();
const educationLevelList = ref<CatalogueSimpleResponse[]>([]);

const handleCreate = () => {
    requestDegreeData.value = null;
    isModalOpen.value = true;
}

//manejar edicion
const handleEdit = async (id: number) => {
    try {
        requestDegreeData.value = await getOntetoEdit(id);
        isModalOpen.value = true;
    } catch (error) {
        console.error("No se pudo cargar la información para editar", error);
        ErrorAlert(error as ApiError);
    }
}

//manejar eliminacion
const handleDelete = (id: number) => {
    ShowDeleteAlert(() => deleteRecord(id));
}

onMounted(async () => {
    const [degrees, levels] = await Promise.allSettled([fetchAll(), getEducationLevels()]);

    if (levels.status === 'fulfilled') educationLevelList.value = levels.value;

    const failed = [degrees, levels].find(r => r.status === 'rejected');
    if (failed) ErrorAlert(failed.reason as ApiError);
})
</script>
