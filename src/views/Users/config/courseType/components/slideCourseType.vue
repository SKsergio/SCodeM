<template>
    <div class="slide_container">
        <!-- filtros -->
        <BtnFilterComponent :active="showFilters" @click="showFilters = !showFilters" />
        <FilterWrapper :show="showFilters">
            <!-- el backend solo filtra por búsqueda y rango de fechas, que FilterComponent ya trae -->
            <FilterComponent @apply-filters="applyFilters"></FilterComponent>
        </FilterWrapper>

        <div class="conatiner_crud">
            <PaginacionComponent :page="page" :total-items="totalElements" :items-per-page="size" :max-pages-shown="5"
                @change="changePage">
            </PaginacionComponent>
            <section class="table__container">
                <TableGridComponent :rows="records" :columns="columns" :length="totalElements" :loading="loading">

                    <template #cell-code="{ row }">
                        <span class="code_chip">{{ row.code }}</span>
                    </template>

                    <template #cell-requireCycle="{ row }">
                        <span class="badge" :class="row.requireCycle ? 'badge--yes' : 'badge--no'">
                            {{ row.requireCycle ? 'Sí' : 'No' }}
                        </span>
                    </template>

                    <template #cell-isReinforcement="{ row }">
                        <span class="badge" :class="row.isReinforcement ? 'badge--yes' : 'badge--no'">
                            {{ row.isReinforcement ? 'Sí' : 'No' }}
                        </span>
                    </template>

                    <template #cell-issuesCertificate="{ row }">
                        <span class="badge" :class="row.issuesCertificate ? 'badge--yes' : 'badge--no'">
                            {{ row.issuesCertificate ? 'Sí' : 'No' }}
                        </span>
                    </template>

                    <template #cell-createdAt="{ row }">
                        <span>{{ formatDate(row.createdAt) }}</span>
                    </template>

                    <template #cell-actions="{ row }">
                        <div class="actions">
                            <button class="btn btn-sm btn-icon btn-soft-primary" v-tooltip="$t('buttons.update')"
                                :aria-label="$t('buttons.update')" @click="emit('edit', row.id)">
                                <IconPencil />
                            </button>

                            <button class="btn btn-sm btn-icon btn-soft-danger" v-tooltip="$t('buttons.delete')"
                                :aria-label="$t('buttons.delete')" @click="emit('delete', row.id)">
                                <IconDelete />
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
    import { type CourseTypeTableRow } from '@/interfaces/Course/CourseTypeInterface';
    import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
    import { formatDate } from '@/utils/FormatDates';
    import type { useCourseType } from '@/composables/useCourseType';
    import FilterWrapper from '@/components/templates/FilterWrapper.vue';
    import FilterComponent from '@/components/generics/FilterComponent.vue';
    import TableGridComponent from '@/components/templates/TableGridComponent.vue';
    import PaginacionComponent from '@/components/generics/PaginacionComponent.vue';
    import BtnFilterComponent from '@/components/buttons/BtnFilterComponent.vue';
    import IconPencil from '~icons/ri/pencil-line';
    import IconDelete from '~icons/ri/delete-bin-line';

    const {
        records,
        pagination,
        loading,
        applyFilters
    } = inject('courseTypeContext') as ReturnType<typeof useCourseType>;

    const emit = defineEmits<{
        (e: 'edit', id: number): void,
        (e: 'delete', id: number): void
    }>();

    //VARIABLES
    const showFilters = ref(false);

    const page = pagination.page;
    const size = pagination.size;
    const totalElements = pagination.totalElements;
    const changePage = pagination.changePage;

    //tabla
    const columns: ColumnDefinition<CourseTypeTableRow>[] = [
        { key: 'id', label: 'ID' },
        { key: 'code', label: 'Código' },
        { key: 'name', label: 'Nombre' },
        { key: 'defaultEvaluationMode', label: 'Modo de evaluación' },
        { key: 'isReinforcement', label: 'Refuerzo' },
        { key: 'requireCycle', label: 'Requiere ciclo' },
        { key: 'issuesCertificate', label: 'Certificado' },
        { key: 'createdAt', label: 'Creado' },
        { key: 'actions', label: 'Acciones' }
    ];
</script>

<style scoped>
.conatiner_crud {
    width: 94%;
    margin: 0 auto;
    margin-top: 15px;
}

.table__container {
    background: var(--color-third);
    display: flex;
    padding: 40px;
    border-radius: 25px 5px 25px 5px;
}
</style>
