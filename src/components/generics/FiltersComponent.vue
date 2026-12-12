<template>
    <!-- Misma UI que FilterComponent; esta versión aplica los filtros directo al CatalogueStore -->
    <FilterComponent :config="props.config" @apply-filters="aplicarFiltros" />
</template>

<script setup lang="ts" generic="T">
import FilterComponent from './FilterComponent.vue'
import { useCatalogueStore } from '@/store/CatalogueStore'
import { type FilterConfig } from '@/interfaces/templates/FilterInterface'

const props = defineProps<{
    store_id: string
    endpoint: string
    config?: FilterConfig[]
}>();

const store = useCatalogueStore<T>(props.store_id, props.endpoint)()

// claves que controla este filtro; se limpian antes de aplicar para que un filtro
// que se quitó no se quede pegado en store.params
const filterKeys = [
    'search', 'fromDate', 'toDate',
    ...(props.config ?? []).map(filter => filter.param || filter.key)
]

const aplicarFiltros = (newFilters: Record<string, any>) => {
    const params = { ...store.params }
    filterKeys.forEach(key => delete params[key])

    store.params = { ...params, ...newFilters }
    store.page = 0
    store.fetchAll()
}
</script>
