<template>
    <div class="slide_container">
        <!-- filtros -->
        <BtnFilterComponent :active="showFilters" @click="showFilters = !showFilters" />
        <FilterWrapper :show="showFilters">
            <FilterComponent :config="filterConfig" @apply-filters="applyFilters"></FilterComponent>
        </FilterWrapper>

        <div class="conatiner_crud">
            <PaginacionComponent :page="page" :total-items="totalElements" :items-per-page="size" :max-pages-shown="5"
                @change="changePage">
            </PaginacionComponent>
            <section class="table__container">
                <TableGridComponent :rows="records" :columns="columns" :length="totalElements" :loading="loading">

                    <template #cell-periodSchemeName="{ row }">
                        <span v-if="row.periodSchemeName">{{ row.periodSchemeName }}</span>
                        <span v-else class="muted" v-tooltip="'Usa el esquema del nivel educativo'">Del nivel</span>
                    </template>

                    <template #cell-effectiveTo="{ row }">
                        <span v-if="row.effectiveTo">{{ row.effectiveTo }}</span>
                        <span v-else class="muted">Sin fecha fin</span>
                    </template>

                    <template #cell-validity="{ row }">
                        <span class="validity_badge" :class="`validity_badge--${validityOf(row)}`">
                            {{ STUDY_PLAN_VALIDITY_LABEL[validityOf(row)] }}
                        </span>
                    </template>

                    <template #cell-createdAt="{ row }">
                        <span>{{ formatDate(row.createdAt) }}</span>
                    </template>

                    <template #cell-actions="{ row }">
                        <div class="actions">
                            <button class="btn btn-sm btn-icon btn-soft-success" v-tooltip="'Materias del plan'"
                                aria-label="Materias del plan" @click="emit('subjects', row)">
                                <IconBook />
                            </button>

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
    import { ref, inject, computed } from 'vue';
    import { type FilterConfig } from '@/interfaces/templates/FilterInterface';
    import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
    import { type StudyPlanResponse, type StudyPlanTableRow } from '@/interfaces/StudyPlan/StudyPlanInterface';
    import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
    import { formatDate } from '@/utils/FormatDates';
    import { getStudyPlanValidity, STUDY_PLAN_VALIDITY_LABEL } from '@/utils/studyPlanValidity';
    import type { useStudyPlan } from '@/composables/useStudyPlan';
    import FilterWrapper from '@/components/templates/FilterWrapper.vue';
    import FilterComponent from '@/components/generics/FilterComponent.vue';
    import TableGridComponent from '@/components/templates/TableGridComponent.vue';
    import PaginacionComponent from '@/components/generics/PaginacionComponent.vue';
    import BtnFilterComponent from '@/components/buttons/BtnFilterComponent.vue';
    import IconPencil from '~icons/ri/pencil-line';
    import IconDelete from '~icons/ri/delete-bin-line';
    import IconBook from '~icons/ri/book-open-line';

    const {
        records,
        pagination,
        loading,
        applyFilters
    } = inject('studyPlanContext') as ReturnType<typeof useStudyPlan>;

    const props = defineProps<{
        educationLevels?: CatalogueSimpleResponse[]
    }>();

    const emit = defineEmits<{
        (e: 'edit', id: number): void,
        (e: 'delete', id: number): void,
        (e: 'subjects', plan: StudyPlanResponse): void
    }>();

    const filterConfig = computed<FilterConfig[]>(() => [
        {
            type: 'select',
            key: 'educationLevelId',
            placeholder: 'Nivel educativo',
            options: [
                { label: 'Todos los niveles', value: null },
                ...(props.educationLevels ?? []).map(el => ({ label: el.name, value: el.id }))
            ]
        },
        {
            type: 'select',
            key: 'onlyCurrent',
            placeholder: 'Vigencia',
            options: [
                { label: 'Todos los planes', value: null },
                { label: 'Solo vigentes', value: true }
            ]
        }
    ]);

    //VARIABLES
    const showFilters = ref(false);

    const page = pagination.page;
    const size = pagination.size;
    const totalElements = pagination.totalElements;
    const changePage = pagination.changePage;

    const validityOf = (row: StudyPlanResponse) => getStudyPlanValidity(row.effectiveFrom, row.effectiveTo);

    //tabla
    const columns: ColumnDefinition<StudyPlanTableRow>[] = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Nombre' },
        { key: 'version', label: 'Versión' },
        { key: 'educationLevelName', label: 'Nivel educativo' },
        { key: 'periodSchemeName', label: 'Esquema de periodos' },
        { key: 'effectiveFrom', label: 'Vigente desde' },
        { key: 'effectiveTo', label: 'Vigente hasta' },
        { key: 'validity', label: 'Estado' },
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

.muted {
    color: var(--color-text1);
    font-style: italic;
}

.validity_badge {
    display: inline-block;
    padding: 2px 10px;
    font-size: 12px;
    font-weight: 600;
    border-radius: 999px;
}

.validity_badge--current {
    color: var(--btn-success);
    background: var(--btn-success-soft);
}

.validity_badge--upcoming {
    color: var(--btn-primary);
    background: var(--btn-primary-soft);
}

.validity_badge--expired {
    color: var(--color-text1);
    background: var(--color-sixth);
}
</style>
