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

                    <template #cell-educationLevelName="{ row }">
                        <span class="level_badge">{{ row.educationLevelName || '—' }}</span>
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
    import { ref, inject, computed } from 'vue';
    import { type FilterConfig } from '@/interfaces/templates/FilterInterface';
    import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
    import { type DegreeTableRow } from '@/interfaces/Degree/DegreeInterface';
    import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
    import { formatDate } from '@/utils/FormatDates';
    import type { useDegree } from '@/composables/useDegree';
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
    } = inject('degreeContext') as ReturnType<typeof useDegree>;

    const props = defineProps<{
        educationLevels?: CatalogueSimpleResponse[]
    }>();

    const emit = defineEmits<{
        (e: 'edit', id: number): void,
        (e: 'delete', id: number): void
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
        }
    ]);

    //VARIABLES
    const showFilters = ref(false);

    const page = pagination.page;
    const size = pagination.size;
    const totalElements = pagination.totalElements;
    const changePage = pagination.changePage;

    //tabla
    const columns: ColumnDefinition<DegreeTableRow>[] = [
        { key: 'id', label: 'ID' },
        { key: 'code', label: 'Código' },
        { key: 'name', label: 'Nombre' },
        { key: 'educationLevelName', label: 'Nivel educativo' },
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

.level_badge {
    display: inline-block;
    padding: 2px 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--btn-primary);
    background: var(--btn-primary-soft);
    border-radius: 999px;
}
</style>
