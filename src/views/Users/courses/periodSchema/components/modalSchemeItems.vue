<template>
    <BaseModalComponent v-model="show" :title="$t('modals.periodSchemeItems.title', { name: scheme?.name ?? '' })"
        custom-class="modal-scheme-items">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="scheme_items">
            <section class="box_panel weight_panel" :class="{ 'is-complete': isComplete }">
                <div class="weight_panel__head">
                    <h3 class="section-title">Peso asignado</h3>
                    <span class="weight_panel__value">
                        <strong>{{ usedWeight }}%</strong> de 100%
                        <span class="hint">&middot; disponible: {{ availableWeight }}%</span>
                    </span>
                </div>
                <div class="weight_bar" role="progressbar" aria-label="Peso asignado del esquema"
                    :aria-valuenow="usedWeight" aria-valuemin="0" aria-valuemax="100">
                    <div class="weight_bar__fill" :style="{ width: `${Math.min(usedWeight, 100)}%` }"></div>
                </div>
                <p v-if="isComplete" class="weight_panel__msg">El esquema ya tiene el 100% asignado.</p>
            </section>

            <section class="box_panel form_panel">
                <div class="form_panel__head">
                    <h3 class="section-title">{{ editingItem ? `Editando "${editingItem.name}"` : 'Nuevo item' }}</h3>
                </div>

                <div class="form_panel__fields">
                    <div class="input__ct field_name">
                        <label for="item-name">Nombre <span class="hint">(máx. 50)</span></label>
                        <input class="input_st" type="text" id="item-name" maxlength="50"
                            placeholder="Ej. Trimestre I" v-model.trim="form.name" @keyup.enter="sendData">
                    </div>

                    <div class="input__ct field_small">
                        <label for="item-weight">Peso % <span class="hint">(máx. {{ maxWeight }})</span></label>
                        <input class="input_st" type="number" id="item-weight" min="0" :max="maxWeight" step="0.01"
                            v-model.number="form.weight" @keyup.enter="sendData">
                    </div>

                    <div class="input__ct field_small">
                        <label for="item-order">Orden</label>
                        <input class="input_st" type="number" id="item-order" min="1" step="1"
                            v-model.number="form.sortOrder" @keyup.enter="sendData">
                    </div>
                </div>

                <div class="form_panel__actions">
                    <BtnCancelComponent v-if="editingItem" @cancel_click="resetForm"></BtnCancelComponent>
                    <BtnCleanComponent v-else @clean_click="resetForm"></BtnCleanComponent>
                    <BtnSaveComponent @save_click="sendData"></BtnSaveComponent>
                </div>
            </section>

            <section class="box_panel table_panel">
                <h3 class="section-title">Items del esquema</h3>

                <TableGridComponent v-if="records.length > 0 || loading" :rows="tableRows" :columns="columns"
                    :length="records.length" :loading="loading">
                    <template #cell-weight="{ row }">{{ row.weight }}%</template>

                    <template #cell-actions="{ row }">
                        <div class="row_actions">
                            <button type="button" class="btn btn-sm btn-icon btn-soft-primary"
                                v-tooltip="$t('buttons.update')" :aria-label="$t('buttons.update')"
                                @click="startEdit(row)">
                                <EditIcon />
                            </button>
                            <button type="button" class="btn btn-sm btn-icon btn-soft-danger"
                                v-tooltip="$t('buttons.delete')" :aria-label="$t('buttons.delete')"
                                @click="onDelete(row)">
                                <DeleteIcon />
                            </button>
                        </div>
                    </template>
                </TableGridComponent>

                <p v-else class="table_empty">Este esquema todavía no tiene items. Agrega el primero arriba.</p>
            </section>
        </div>
    </BaseModalComponent>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import CloseIcon from '~icons/ri/close-large-line';
import EditIcon from '~icons/ri/pencil-line';
import DeleteIcon from '~icons/ri/delete-bin-line';
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import TableGridComponent from '@/components/templates/TableGridComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ShowUpdateAlert } from '@/components/alerts/UpdateAlert';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { usePeriodSchemeItem } from '@/composables/usePeriodSchemeItem';
import { type PeriodSchemeInterface } from '@/interfaces/Catalogues/CataloguesInterface';
import { type PeriodSchemeItemRequest, type PeriodSchemeItemResponse, type PeriodTableRow } from '@/interfaces/Period/periodSchemeItemInterface';
import { type ColumnDefinition } from '@/interfaces/templates/TableInterface';
import { type ApiError } from '@/interfaces/ApiError';

const props = defineProps<{
    modelValue: boolean
    scheme: PeriodSchemeInterface | null
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
}>();

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
});

const closeModal = () => {
    show.value = false
}

const {
    records,
    loading,
    usedWeight,
    loadScheme,
    createRecord,
    updateRecord,
    deleteRecord
} = usePeriodSchemeItem();

const columns: ColumnDefinition<PeriodTableRow>[] = [
    { key: 'sortOrder', label: 'Orden', width: '80px' },
    { key: 'name', label: 'Nombre' },
    { key: 'weight', label: 'Peso', width: '100px' },
    { key: 'actions', label: 'Acciones', width: '110px' },
];
const tableRows = computed<PeriodTableRow[]>(() => records.value);

const editingItem = ref<PeriodSchemeItemResponse | null>(null);

const nextSortOrder = () => records.value.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1;

const getInitialForm = (): PeriodSchemeItemRequest => ({
    name: '',
    weight: null as unknown as number,
    sortOrder: nextSortOrder(),
    periodSchemeId: props.scheme?.id as number,
});
const form = ref<PeriodSchemeItemRequest>(getInitialForm());

const resetForm = () => {
    editingItem.value = null
    form.value = getInitialForm()
}

const otherItems = computed(() => records.value.filter(item => item.id !== editingItem.value?.id));

const round = (value: number) => Math.round(value * 100) / 100;
const maxWeight = computed(() =>
    round(Math.max(0, 100 - otherItems.value.reduce((sum, item) => sum + (item.weight ?? 0), 0)))
);
const availableWeight = computed(() => round(Math.max(0, 100 - usedWeight.value)));
const isComplete = computed(() => usedWeight.value >= 100);

watch(
    () => props.modelValue,
    async (isOpen) => {
        if (!isOpen || !props.scheme) return
        editingItem.value = null
        try {
            await loadScheme(props.scheme.id)
        } catch (error) {
            ErrorAlert(error as ApiError)
        }
        form.value = getInitialForm()
    }
);

const startEdit = (item: PeriodSchemeItemResponse) => {
    editingItem.value = item
    form.value = {
        name: item.name,
        weight: item.weight,
        sortOrder: item.sortOrder,
        periodSchemeId: props.scheme?.id as number,
    }
}

const validateForm = (): string | null => {
    const { name, weight, sortOrder } = form.value

    if (!props.scheme?.id) {
        return 'No se ha seleccionado un esquema'
    }
    if (!name) {
        return 'El nombre es obligatorio'
    }
    if (otherItems.value.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        return `El esquema ya tiene un item llamado "${name}"`
    }
    if (weight === null || weight === undefined || Number.isNaN(weight) || weight <= 0) {
        return 'El peso debe ser mayor a 0'
    }
    if (weight > maxWeight.value) {
        return `El esquema solo tiene ${maxWeight.value}% de peso disponible`
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 1) {
        return 'El orden debe ser un número entero mayor a 0'
    }
    const sameOrder = otherItems.value.find(item => item.sortOrder === sortOrder)
    if (sameOrder) {
        return `El orden ${sortOrder} ya lo usa "${sameOrder.name}"`
    }
    return null
}

const sendData = async () => {
    const validationError = validateForm()
    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const data: PeriodSchemeItemRequest = { ...form.value, periodSchemeId: props.scheme!.id }
    const editing = editingItem.value

    const ok = editing
        ? await ShowUpdateAlert(editing.name, async () => { await updateRecord(editing.id, data) })
        : await ShowCreateAlert(() => createRecord(data))

    if (ok) resetForm()
}

const onDelete = async (item: PeriodSchemeItemResponse) => {
    const ok = await ShowDeleteAlert(() => deleteRecord(item.id))
    if (ok && editingItem.value?.id === item.id) resetForm()
    else if (ok && !editingItem.value) form.value.sortOrder = nextSortOrder()
}
</script>

<style>
.modal-scheme-items {
    width: 100%;
    max-width: 860px;
    margin: 0 auto;
    padding: 0 !important;
    background-color: var(--color-sixth) !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
}
</style>

<style scoped>
.scheme_items {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 24px 30px 30px;
    font-family: var(--font-v1);
    color: var(--color-text1);
}

.box_panel {
    flex-direction: column;
}

.section-title {
    margin: 0;
}

.hint {
    font-weight: 400;
    color: var(--color-text1);
}

.weight_panel {
    gap: 10px;
}

.weight_panel__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
}

.weight_panel__value {
    font-size: 13px;
    color: var(--color-text-content);
    font-variant-numeric: tabular-nums;
}

.weight_bar {
    height: 10px;
    border-radius: 999px;
    background: var(--color-sixth);
    overflow: hidden;
}

.weight_bar__fill {
    height: 100%;
    border-radius: inherit;
    background: var(--color-eight);
    transition: width .3s ease;
}

.weight_panel.is-complete .weight_bar__fill {
    background: var(--btn-success);
}

.weight_panel__msg {
    margin: 0;
    font-size: 12px;
    color: var(--btn-success);
}

/* formulario */
.form_panel__fields {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
}

.form_panel__fields .input__ct {
    width: auto;
}

.form_panel__fields label {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.field_name {
    flex: 1 1 260px;
}

.field_small {
    flex: 0 1 140px;
}

.form_panel__actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

/* tabla */
.table_panel :deep(.table_section) {
    max-height: 280px;
    overflow-y: auto;
}

.row_actions {
    display: flex;
    gap: 6px;
}

.table_empty {
    margin: 0;
    font-size: 13px;
    color: var(--color-text1);
}

@media (prefers-reduced-motion: reduce) {
    .weight_bar__fill {
        transition: none;
    }
}
</style>
