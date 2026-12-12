<template>
    <BaseModalComponent v-model="show" :title="$t(isEdit ? 'modals.degree.edit' : 'modals.degree.create')"
        :custom-class="'modal-degree'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container">
            <!-- FORMULARIO -->
            <div class="form_wrapper">

                <!-- Datos generales -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Datos generales</h3>

                    <div class="input__ct full">
                        <label for="degree-name">Nombre <span class="hint">(máx. 100)</span></label>
                        <input class="input_st" type="text" id="degree-name" maxlength="100"
                            placeholder="Ej. Primer Grado" v-model.trim="newDegree.name">
                    </div>

                    <div class="input__ct full">
                        <label for="degree-code">Código <span class="hint">(máx. 25)</span></label>
                        <input class="input_st" type="text" id="degree-code" maxlength="25"
                            placeholder="Ej. 1G" v-model.trim="newDegree.code">
                    </div>
                </section>

                <!-- Nivel educativo -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Nivel educativo</h3>

                    <div class="form-group">
                        <label>Nivel al que pertenece</label>
                        <Multiselect v-model="newDegree.educationLevelId" :options="educationLevels" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true"
                            placeholder="Selecciona un nivel educativo..." noOptionsText="La lista está vacía"
                            noResultsText="Sin resultados" />
                    </div>
                </section>
            </div>

            <!-- PREVISUALIZADOR -->
            <aside class="previsualizar box_panel">
                <div class="expediente-header">
                    <h2>PREVIEW</h2>
                </div>

                <div class="expediente-content">
                    <div class="field">
                        <label>Nombre</label>
                        <p>{{ newDegree.name ? newDegree.name.toUpperCase() : EMPTY }}</p>
                    </div>
                    <div class="field">
                        <label>Código</label>
                        <p>{{ newDegree.code ? newDegree.code.toUpperCase() : EMPTY }}</p>
                    </div>

                    <div class="divider"></div>

                    <div class="field">
                        <label>Nivel educativo</label>
                        <p>{{ getLevelName(newDegree.educationLevelId) }}</p>
                    </div>
                </div>
            </aside>
        </div>

        <section class="btn_section">
            <BtnSaveComponent @save_click="sendData"></BtnSaveComponent>
            <BtnCleanComponent @clean_click="clean_form"></BtnCleanComponent>
            <BtnCancelComponent @cancel_click="closeModal"></BtnCancelComponent>
        </section>
    </BaseModalComponent>
</template>

<script lang="ts" setup>
import { computed, inject, ref, watch } from 'vue';
import Multiselect from '@vueform/multiselect';
import '@vueform/multiselect/themes/default.css';
import CloseIcon from '~icons/ri/close-large-line'
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ShowUpdateAlert } from '@/components/alerts/UpdateAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import type { useDegree } from '@/composables/useDegree';
import { type DegreeEditResponse, type DegreeRequest } from '@/interfaces/Degree/DegreeInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';

const {
    createRecord,
    updateRecord
} = inject("degreeContext") as ReturnType<typeof useDegree>

//PROPS Y EMITS
const props = defineProps<{
    modelValue: boolean
    degree?: DegreeEditResponse | null,
    educationLevels?: CatalogueSimpleResponse[]
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
}>()

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const EMPTY = '—'
const isEdit = computed(() => !!props.degree?.id)

//INICIALIZACIONES
const getInitialDegree = (): DegreeRequest => ({
    name: '',
    code: '',
    educationLevelId: null as unknown as number,
})
const newDegree = ref<DegreeRequest>(getInitialDegree());

const fromEdit = ({ name, code, educationLevelId }: DegreeEditResponse): DegreeRequest =>
    ({ name, code, educationLevelId })

//al editar, limpiar vuelve a los valores guardados
const clean_form = () => {
    newDegree.value = props.degree ? fromEdit(props.degree) : getInitialDegree()
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (!isOpen) return
        newDegree.value = props.degree ? fromEdit(props.degree) : getInitialDegree()
    }
)

const closeModal = () => {
    show.value = false
}

const getLevelName = (id: number | null) => {
    if (!id) return EMPTY
    return props.educationLevels?.find(el => el.id === id)?.name ?? 'sin nombre'
}

const validateForm = (): string | null => {
    const { name, code, educationLevelId } = newDegree.value

    if (!name) {
        return 'El nombre es obligatorio'
    }
    if (name.length > 100) {
        return 'El nombre no puede tener más de 100 caracteres'
    }
    if (!code) {
        return 'El código es obligatorio'
    }
    if (code.length > 25) {
        return 'El código no puede tener más de 25 caracteres'
    }
    if (!educationLevelId) {
        return 'Selecciona un nivel educativo'
    }
    return null
}

const saveData = async () => {
    if (props.degree?.id) {
        await updateRecord(props.degree.id, newDegree.value)
    } else {
        await createRecord(newDegree.value)
    }
}

const sendData = async () => {
    const validationError = validateForm()

    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const ok = props.degree?.id
        ? await ShowUpdateAlert(props.degree.code, saveData)
        : await ShowCreateAlert(saveData)

    if (ok) closeModal()
}
</script>

<!-- sin scoped: la clase la recibe el DialogPanel, que vive dentro de BaseModalComponent -->
<style>
.modal-degree {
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
.form-group,
.input__ct.full {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
}

.form-group label,
.input__ct label {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.hint {
    font-weight: 400;
    color: var(--color-text1);
}

.previsualizar {
    align-self: start;
}
</style>
