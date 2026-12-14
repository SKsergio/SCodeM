<template>
    <div class="conatiner__data_load">

        <!-- cabecera -->
        <HeaderComponent :show-add="true" :title="'Tipos de Curso'" @open-modal="handleCreate()">
        </HeaderComponent>

        <!-- contenedor -->
        <slideCourseType @edit="handleEdit" @delete="handleDelete">
        </slideCourseType>

        <!-- modal de editar y crear -->
        <modalCrearEditar v-model="isModalOpen" :course-type="requestCourseTypeData">
        </modalCrearEditar>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, provide, ref } from 'vue';
import slideCourseType from './components/slideCourseType.vue';
import modalCrearEditar from './components/modalCrearEditar.vue';
import HeaderComponent from '@/components/templates/HeaderComponent.vue';
import { useCourseType } from '@/composables/useCourseType';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type CourseTypeResponse } from '@/interfaces/Course/CourseTypeInterface';
import { type ApiError } from '@/interfaces/ApiError';

const isModalOpen = ref(false);
const courseTypeState = useCourseType();
const requestCourseTypeData = ref<CourseTypeResponse | null>(null);

//proveemos el estado a los hijos
provide("courseTypeContext", courseTypeState);
const { fetchAll, getDetail, deleteRecord } = courseTypeState;

const handleCreate = () => {
    requestCourseTypeData.value = null;
    isModalOpen.value = true;
}

//manejar edicion
const handleEdit = async (id: number) => {
    try {
        requestCourseTypeData.value = await getDetail(id);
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
    try {
        await fetchAll();
    } catch (error) {
        ErrorAlert(error as ApiError);
    }
})
</script>
