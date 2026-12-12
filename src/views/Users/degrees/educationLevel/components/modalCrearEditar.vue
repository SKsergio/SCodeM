<template>
    <BaseModalComponent v-model="show" :title="$t(isEdit ? 'modals.educationLevel.edit' : 'modals.educationLevel.create')"
        :custom-class="'modal-education-level'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container">
            <!-- FORMULARIO -->
            <div class="form_wrapper">

                <!-- Datos generales -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Datos generales</h3>

                    <div class="input__ct full">
                        <label for="level-name">Nombre <span class="hint">(máx. 100)</span></label>
                        <input class="input_st" type="text" id="level-name" maxlength="100"
                            placeholder="Ej. Educación Básica" v-model.trim="newLevel.name">
                    </div>

                    <div class="input__ct full">
                        <label for="level-code">Código <span class="hint">(máx. 25)</span></label>
                        <input class="input_st" type="text" id="level-code" maxlength="25"
                            placeholder="Ej. EB" v-model.trim="newLevel.code">
                    </div>
                </section>

                <!-- Configuración -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Configuración</h3>

                    <div class="form-group">
                        <label>Esquema de periodos</label>
                        <Multiselect v-model="newLevel.periodSchemeId" :options="periodSchemes" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true"
                            placeholder="Selecciona un esquema..." noOptionsText="La lista está vacía"
                            noResultsText="Sin resultados" />
                    </div>

                    <label class="switch_field" for="level-study-plan">
                        <span class="switch_field__text">
                            <span class="switch_field__label">Usa plan de estudios</span>
                            <span class="hint">Indica si los grados de este nivel trabajan con un plan de estudios.</span>
                        </span>
                        <input type="checkbox" id="level-study-plan" class="switch" role="switch"
                            v-model="newLevel.usesStudyPlan">
                    </label>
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
                        <p>{{ newLevel.name ? newLevel.name.toUpperCase() : EMPTY }}</p>
                    </div>
                    <div class="field">
                        <label>Código</label>
                        <p>{{ newLevel.code ? newLevel.code.toUpperCase() : EMPTY }}</p>
                    </div>

                    <div class="divider"></div>

                    <div class="field">
                        <label>Esquema de periodos</label>
                        <p>{{ getSchemeName(newLevel.periodSchemeId) }}</p>
                    </div>
                    <div class="field">
                        <label>Plan de estudios</label>
                        <p>{{ newLevel.usesStudyPlan ? 'Sí' : 'No' }}</p>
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
import type { useEducationLevel } from '@/composables/useEducationLevel';
import { type EducationLevelEditResponse, type EducationLevelRequest } from '@/interfaces/EducationLevel/EducationLevelInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';

const {
    createRecord,
    updateRecord
} = inject("educationLevelContext") as ReturnType<typeof useEducationLevel>

const props = defineProps<{
    modelValue: boolean
    level?: EducationLevelEditResponse | null,
    periodSchemes?: CatalogueSimpleResponse[]
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
}>()

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const EMPTY = '—'
const isEdit = computed(() => !!props.level?.id)

//INICIALIZACIONES
const getInitialLevel = (): EducationLevelRequest => ({
    name: '',
    code: '',
    usesStudyPlan: false,
    periodSchemeId: null as unknown as number,
})
const newLevel = ref<EducationLevelRequest>(getInitialLevel());

const clean_form = () => {
    newLevel.value = props.level ? fromEdit(props.level) : getInitialLevel()
}

const fromEdit = ({ name, code, usesStudyPlan, periodSchemeId }: EducationLevelEditResponse): EducationLevelRequest =>
    ({ name, code, usesStudyPlan, periodSchemeId })

watch(
    () => props.modelValue,
    (isOpen) => {
        if (!isOpen) return
        newLevel.value = props.level ? fromEdit(props.level) : getInitialLevel()
    }
)

const closeModal = () => {
    show.value = false
}

const getSchemeName = (id: number | null) => {
    if (!id) return EMPTY
    return props.periodSchemes?.find(ps => ps.id === id)?.name ?? 'sin nombre'
}

const validateForm = (): string | null => {
    const { name, code, periodSchemeId } = newLevel.value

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
    if (!periodSchemeId) {
        return 'Selecciona un esquema de periodos'
    }
    return null
}

const saveData = async () => {
    if (props.level?.id) {
        await updateRecord(props.level.id, newLevel.value)
    } else {
        await createRecord(newLevel.value)
    }
}

const sendData = async () => {
    const validationError = validateForm()

    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const ok = props.level?.id
        ? await ShowUpdateAlert(props.level.code, saveData)
        : await ShowCreateAlert(saveData)

    if (ok) closeModal()
}
</script>

<!-- sin scoped: la clase la recibe el DialogPanel, que vive dentro de BaseModalComponent -->
<style>
.modal-education-level {
    width: 100%;
    max-width: 900px;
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

/* interruptor de plan de estudios */
.switch_field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    cursor: pointer;
}

.switch_field__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12px;
}

.switch_field__label {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.switch {
    appearance: none;
    flex-shrink: 0;
    position: relative;
    width: 42px;
    height: 24px;
    margin: 0;
    border-radius: 999px;
    background: var(--color-lines);
    cursor: pointer;
    transition: background-color .2s ease;
}

.switch::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .3);
    transition: transform .2s ease;
}

.switch:checked {
    background: var(--color-eight);
}

.switch:checked::after {
    transform: translateX(18px);
}

.switch:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-eight) 25%, transparent);
}

@media (prefers-reduced-motion: reduce) {
    .switch,
    .switch::after {
        transition: none;
    }
}
</style>
