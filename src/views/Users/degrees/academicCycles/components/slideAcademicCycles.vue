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

                            <button class="btn btn-sm btn-icon btn-soft-warning" v-tooltip="'Inscripciones'"
                                @click="openInscriptions(row)">
                                <RiUserAddLine />
                            </button>

                            <button v-if="row.status === StatusEnum.OPEN" class="btn btn-sm btn-icon btn-soft-warning"
                                v-tooltip="'Cerrar'" @click="toggleStatus(row)">
                                <IconLock />
                            </button>
                            <button v-else class="btn btn-sm btn-icon btn-soft-success" v-tooltip="'Abrir'"
                                @click="toggleStatus(row)">
                                <IconLockUnlock />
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
    import { useRouter } from 'vue-router';
    import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
    import { type AcademicCycleTableRow } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
    import type { useAcademicCycle } from '@/composables/useAcademicCycle';
    import FilterWrapper from '@/components/templates/FilterWrapper.vue';
    import FilterComponent from '@/components/generics/FilterComponent.vue';
    import TableGridComponent from '@/components/templates/TableGridComponent.vue';
    import PaginacionComponent from '@/components/generics/PaginacionComponent.vue';
    import BtnFilterComponent from '@/components/buttons/BtnFilterComponent.vue';
    import { StatusEnum } from '@/enum/StatusEnum';
    import IconPencil from '~icons/ri/pencil-line';
    import IconDelete from '~icons/ri/delete-bin-line';
    import IconLock from '~icons/ri/lock-line';
    import IconLockUnlock from '~icons/ri/lock-unlock-line';  
    import RiUserAddLine from '~icons/ri/user-add-line';  

    const router = useRouter();

    const {
        records,
        pagination,
        fetchAll,
        loading
    } = inject('academicCycleContext') as ReturnType<typeof useAcademicCycle>;

    //VARIABLES
    const showFilters = ref(false);

    const page = pagination.page;
    const size = pagination.size;
    const totalElements = pagination.totalElements;
    const changePage = pagination.changePage;

    //emits
    const emit = defineEmits<{
        (e: 'edit', id:number):void,
        (e: 'delete', id:number):void,
        (e: 'view-details', id:number):void
        (e: 'toggle-status', id: number, newStatus:StatusEnum): void,
    }>();


    //tabla
    const columns: ColumnDefinition<AcademicCycleTableRow>[] = [
        { key: 'id', label: 'ID' },
        { key: 'fullName', label: 'Name' },
        { key: 'code', label: 'Degree Code' },
        { key: 'tutorName', label: 'Tutor' },
        { key: 'studyPlanName', label: 'Study Plan' },
        { key: 'ability', label: 'Ability' },
        { key: 'startDate', label: 'Start Date' },
        { key: 'endDate', label: 'End Date' },
        { key: 'status', label: 'Status'},
        { key: 'actions', label: 'Actions' }
    ];

    function editRow(record:AcademicCycleTableRow) {
        emit('edit', record.id)
    }

    function deleteRow(record:AcademicCycleTableRow) {
        emit('delete', record.id)
    }

    function toggleStatus(record: AcademicCycleTableRow) {
        emit('toggle-status', record.id, record.status)
    }
    
    function openInscriptions(record: AcademicCycleTableRow) {
        router.push({
        name: 'EnrollmentDegreeMagnament', 
            query: { 
                detailId: record.id 
            }
        });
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