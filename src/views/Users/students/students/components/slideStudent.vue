<template>
    <div class="slide_container">
        <!-- filtros -->
        <BtnFilterComponent :active="showFilters" @click="showFilters = !showFilters" />
        <FilterWrapper :show="showFilters">
            <FilterComponent @apply-filters="handleFilters"></FilterComponent>
        </FilterWrapper>

        <div class="conatiner_crud">
            <PaginacionComponent :page="page" :total-items="totalElements" :items-per-page="size" :max-pages-shown="5"
                @change="changePage">
            </PaginacionComponent>
            <section class="table__container">
                <TableGridComponent :rows="records" :columns="columns" :length="totalElements" :loading="loading">


                    <template #cell-routePhoto="{ row }">
                        <img v-if="row.routePhoto" :src="prefijo + row.routePhoto" class="img_file" />
                        <span v-else>Sin foto</span>
                    </template>

                    <template #cell-actions="{ row }">
                        <div class="actions">
                            <button class="btn btn-sm btn-icon btn-soft-primary" v-tooltip="'Editar'"
                                @click="editRow(row)">
                                <IconPencil />
                            </button>

                            <button class="btn btn-sm btn-icon btn-soft-danger" v-tooltip="'Eliminar'"
                                @click="deleteRow(row)">
                                <IconDelete />
                            </button>

                            <button class="btn btn-sm btn-icon btn-soft-success" v-tooltip="'Reporte de Notas'"
                                @click="viewReportCard(row)">
                                <RiFileChartFill   />
                            </button>
                        </div>
                    </template>

                </TableGridComponent>
            </section>
            <PaginacionComponent :page="page" :total-items="totalElements" :items-per-page="size" :max-pages-shown="5"
                @change="changePage">
            </PaginacionComponent>
        </div>

    </div>
</template>

<script lang="ts" setup>
    import { ref, inject } from 'vue';
    import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
    import { type StudentTableRow } from '@/interfaces/students/studentInterface';
    import type { useStudents } from '@/composables/useStudent';
    import FilterWrapper from '@/components/templates/FilterWrapper.vue';
    import FilterComponent from '@/components/generics/FilterComponent.vue';
    import TableGridComponent from '@/components/templates/TableGridComponent.vue';
    import PaginacionComponent from '@/components/generics/PaginacionComponent.vue';
    import BtnFilterComponent from '@/components/buttons/BtnFilterComponent.vue';
    import IconPencil from '~icons/ri/pencil-line';
    import IconDelete from '~icons/ri/delete-bin-line';
    import RiFileChartFill  from '~icons/ri/file-chart-fill';


    const {
        records,
        pagination,
        fetchAll,
        loading
    } = inject('studentContext') as ReturnType<typeof useStudents>;


    //VARIABLES
    const showFilters = ref(false);
    const prefijo = import.meta.env.VITE_BASE_URL;

    const page = pagination.page;
    const size = pagination.size;
    const totalElements = pagination.totalElements;
    const changePage = pagination.changePage;

    //emits
    const emit = defineEmits<{
        (e: 'edit', id:number):void,
        (e: 'delete', id:number):void,
        (e: 'view-details', id:number):void,
        (e: 'view-report-card', id:number):void
    }>();


    //tabla
    const columns: ColumnDefinition<StudentTableRow>[] = [
        { key: 'id', label: 'ID' },
        { key: 'fullName', label: 'Full Name' },
        { key: 'carnet', label: 'Carnet' },
        { key: 'email', label: 'Email' },
        { key: 'age', label: 'Age' },
        { key: 'routePhoto', label: 'Photo' },
        { key: 'actions', label: 'Actions' }
    ];

    function editRow(record:StudentTableRow) {
        emit('edit', record.id)
    }

    function deleteRow(record:StudentTableRow) {
        emit('delete', record.id)
    }

    function viewReportCard(record:StudentTableRow) {
        emit('view-report-card', record.id)
    }

    

    const handleFilters = async (newFilters: Record<string, any>) => {
        pagination.changePage(0);
        await fetchAll(newFilters);
    }
</script>

<style scoped>
@import url('@/css/variables.css');

.slide__cotainer {
    background: var(--color-third);
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 25px;
    padding: 30px;
    border-radius: 25px 5px 25px 5px;
    /* margin-bottom: 40px; */
}

.conatiner_crud {
    width: 94%;
    margin: 0 auto;
    margin-top: 15px;
}

.conatiner__data_load {
    display: flex;
    flex-direction: column;
    position: relative;
}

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