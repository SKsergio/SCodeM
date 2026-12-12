<template>
    <div class="conatiner__data_load">

        <!-- cabecera -->
        <HeaderComponent :show-add="true" :title="'Niveles Educativos'" @open-modal="handleCreate()">
        </HeaderComponent>

        <!-- contenedor -->
        <slideEducationLevels :period-schemes="periodSchemeList" @edit="handleEdit" @delete="handleDelete">
        </slideEducationLevels>

        <!-- modal de editar y crear -->
        <modalCrearEditar v-model="isModalOpen" :period-schemes="periodSchemeList" :level="requestLevelData">
        </modalCrearEditar>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, provide, ref } from 'vue';
import slideEducationLevels from './components/slideEducationLevels.vue';
import modalCrearEditar from './components/modalCrearEditar.vue';
import HeaderComponent from '@/components/templates/HeaderComponent.vue';
import { useEducationLevel } from '@/composables/useEducationLevel';
import { useCatalogue } from '@/composables/useCatalogue';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type EducationLevelEditResponse } from '@/interfaces/EducationLevel/EducationLevelInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';

const isModalOpen = ref(false);
const levelState = useEducationLevel();
const requestLevelData = ref<EducationLevelEditResponse | null>(null);

//proveemos el estado a los hijos
provide("educationLevelContext", levelState);
const { fetchAll, getOntetoEdit, deleteRecord } = levelState;

//esquemas de periodos para el select del modal y el filtro
const { getSelects: getPeriodSchemes } = useCatalogue<CatalogueSimpleResponse>('period-schemes');
const periodSchemeList = ref<CatalogueSimpleResponse[]>([]);

const handleCreate = () => {
    requestLevelData.value = null;
    isModalOpen.value = true;
}

//manejar edicion
const handleEdit = async (id: number) => {
    try {
        requestLevelData.value = await getOntetoEdit(id);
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
    const [levels, schemes] = await Promise.allSettled([fetchAll(), getPeriodSchemes()]);

    if (schemes.status === 'fulfilled') periodSchemeList.value = schemes.value;

    const failed = [levels, schemes].find(r => r.status === 'rejected');
    if (failed) ErrorAlert(failed.reason as ApiError);
})
</script>
