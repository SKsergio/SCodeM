<template>
    <section class="filters__row">
        <BtnSearchComponent class="filters__search" :model-value="filters.search" @search_input="onSearchInput" />

        <VueDatePicker v-model="filters.startDate" :enable-time-picker="false" :auto-apply="true" :teleport="true"
            locale="es" format="yyyy-MM-dd" model-type="yyyy-MM-dd" placeholder="Fecha inicio"
            class="filters__field datepicker_st" @update:model-value="aplicarFiltros" />

        <VueDatePicker v-model="filters.endDate" :enable-time-picker="false" :auto-apply="true" :teleport="true"
            locale="es" format="yyyy-MM-dd" model-type="yyyy-MM-dd" placeholder="Fecha fin"
            class="filters__field datepicker_st" @update:model-value="aplicarFiltros" />

        <component v-for="filter in props.config" :key="filter.key" :is="resolveComponent(filter.type)"
            class="filters__field" :class="{ datepicker_st: filter.type === 'date' }"
            v-model="filters[filter.key]" v-bind="extraProps(filter)" @update:model-value="aplicarFiltros" />

        <button type="button" class="filters__clear" :disabled="!hasActiveFilters" @click="limpiarFiltros">
            <IconReset />
            Limpiar
        </button>
    </section>
</template>

<script setup lang="ts">
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { computed, reactive } from 'vue'
import BtnSearchComponent from '../buttons/BtnSearchComponent.vue'
import selectInputComponent from '../buttons/selectInputComponent.vue'
import IconReset from '~icons/ri/refresh-line'
import { type FilterConfig, type FilterType } from '@/interfaces/templates/FilterInterface'

const componentMap: Record<FilterType, any> = {
    search: BtnSearchComponent,
    date: VueDatePicker,
    select: selectInputComponent
}

const resolveComponent = (type: FilterType) => {
    return componentMap[type] ?? BtnSearchComponent
}

const props = defineProps<{
    config?: FilterConfig[]
}>();

const emit = defineEmits<{
    (e: 'apply-filters', filters: Record<string, any>): void
}>();

// props que se pasan al componente dinámico (sin key/param/type, que son de configuración)
const extraProps = (filter: FilterConfig) => {
    const { key, param, type, ...rest } = filter
    return type === 'date'
        ? { ...rest, enableTimePicker: false, autoApply: true, teleport: true, locale: 'es', format: 'yyyy-MM-dd', modelType: 'yyyy-MM-dd' }
        : rest
}

const filters = reactive<Record<string, any>>({
    search: '',
    startDate: null,
    endDate: null
})

props.config?.forEach(filter => {
    filters[filter.key] = null
})

const hasActiveFilters = computed(() =>
    Object.values(filters).some(value => value !== null && value !== '' && value !== undefined)
)

const onSearchInput = (value: string) => {
    filters.search = value
    aplicarFiltros()
}

const limpiarFiltros = () => {
    filters.search = ''
    filters.startDate = null
    filters.endDate = null
    props.config?.forEach(filter => {
        filters[filter.key] = null
    })
    aplicarFiltros()
}

const aplicarFiltros = () => {
    const payload: Record<string, any> = {
        search: filters.search,
        fromDate: filters.startDate,
        toDate: filters.endDate,
    }

    // los dinámicos
    props.config?.forEach(filter => {
        const paramKey = filter.param || filter.key
        payload[paramKey] = filters[filter.key]
    })

    const cleanedPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, value]) => value !== null && value !== '' && value !== undefined)
    );

    emit('apply-filters', cleanedPayload);
}
</script>

<style scoped>
.filters__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.filters__search {
    flex: 2 1 260px;
}

.filters__field {
    flex: 1 1 170px;
}

/* el datepicker con la misma altura y forma que el resto de campos */
.datepicker_st :deep(.dp__input) {
    height: 40px;
    font-size: .9rem;
    border-radius: 8px;
    background-color: var(--color-primary);
    color: var(--color-text-content);
}

.filters__clear {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 40px;
    padding: 0 12px;
    font: inherit;
    font-size: .875rem;
    font-weight: 500;
    color: var(--act-ghost-text);
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
}

.filters__clear svg {
    width: 16px;
    height: 16px;
}

.filters__clear:hover:not(:disabled) {
    color: var(--act-ghost-text-hover);
    background: var(--act-ghost-bg-hover);
}

.filters__clear:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: 2px;
}

.filters__clear:disabled {
    opacity: .45;
    cursor: default;
}
</style>
