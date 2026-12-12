<template>
    <BaseModalComponent v-model="show" :title="$t(isEdit ? 'modals.studyPlan.edit' : 'modals.studyPlan.create')"
        :custom-class="'modal-study-plan'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container">
            <!-- FORMULARIO -->
            <div class="form_wrapper">

                <!-- Datos generales -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Datos generales</h3>

                    <div class="row_fields">
                        <div class="input__ct grow">
                            <label for="plan-name">Nombre <span class="hint">(máx. 150)</span></label>
                            <input class="input_st" type="text" id="plan-name" maxlength="150"
                                placeholder="Ej. Plan Básica" v-model.trim="newPlan.name">
                        </div>

                        <div class="input__ct small">
                            <label for="plan-version">Versión <span class="hint">(máx. 30)</span></label>
                            <input class="input_st" type="text" id="plan-version" maxlength="30"
                                placeholder="Ej. 2027" v-model.trim="newPlan.version">
                        </div>
                    </div>
                </section>

                <!-- Relaciones -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Nivel y esquema</h3>

                    <div class="form-group">
                        <label>Nivel educativo <span class="hint">(solo niveles que usan plan de estudios)</span></label>
                        <Multiselect v-model="newPlan.educationLevelId" :options="educationLevels" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true"
                            placeholder="Selecciona un nivel educativo..." noOptionsText="La lista está vacía"
                            noResultsText="Sin resultados" />
                    </div>

                    <div class="form-group">
                        <label>Esquema de periodos <span class="hint">(opcional)</span></label>
                        <Multiselect v-model="newPlan.periodSchemeId" :options="periodSchemes" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true" :can-clear="true"
                            :placeholder="schemePlaceholder" noOptionsText="La lista está vacía"
                            noResultsText="Sin resultados" />
                        <span class="hint">
                            Si no eliges uno se usa el del nivel educativo<template v-if="levelSchemeName">:
                                <strong>{{ levelSchemeName }}</strong></template>.
                        </span>
                    </div>
                </section>

                <!-- Vigencia -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Vigencia</h3>

                    <div class="row_fields">
                        <div class="input__ct grow">
                            <label>Vigente desde</label>
                            <VueDatePicker v-model="newPlan.effectiveFrom" locale="es" format="yyyy-MM-dd"
                                model-type="yyyy-MM-dd" :teleport="true" :enable-time-picker="false" auto-apply
                                placeholder="yyyy-mm-dd" />
                        </div>

                        <div class="input__ct grow">
                            <label>Vigente hasta <span class="hint">(opcional)</span></label>
                            <VueDatePicker v-model="newPlan.effectiveTo" locale="es" format="yyyy-MM-dd"
                                model-type="yyyy-MM-dd" :teleport="true" :enable-time-picker="false" auto-apply
                                :min-date="newPlan.effectiveFrom || undefined" placeholder="Sin fecha fin" />
                        </div>
                    </div>
                    <span class="hint">Sin fecha fin, el plan queda vigente hasta que se le asigne una.</span>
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
                        <p>{{ newPlan.name ? newPlan.name.toUpperCase() : EMPTY }}</p>
                    </div>
                    <div class="field">
                        <label>Versión</label>
                        <p>{{ newPlan.version ? newPlan.version.toUpperCase() : EMPTY }}</p>
                    </div>

                    <div class="divider"></div>

                    <div class="field">
                        <label>Nivel educativo</label>
                        <p>{{ getName(educationLevels, newPlan.educationLevelId) }}</p>
                    </div>
                    <div class="field">
                        <label>Esquema de periodos</label>
                        <p>{{ newPlan.periodSchemeId ? getName(periodSchemes, newPlan.periodSchemeId)
                            : (levelSchemeName ? `${levelSchemeName} (del nivel)` : EMPTY) }}</p>
                    </div>

                    <div class="divider"></div>

                    <div class="field-row">
                        <div class="field">
                            <label>Desde</label>
                            <p>{{ newPlan.effectiveFrom || EMPTY }}</p>
                        </div>
                        <div class="field">
                            <label>Hasta</label>
                            <p>{{ newPlan.effectiveTo || 'Sin fecha fin' }}</p>
                        </div>
                    </div>
                    <div class="field" v-if="newPlan.effectiveFrom">
                        <label>Estado</label>
                        <p>{{ STUDY_PLAN_VALIDITY_LABEL[getStudyPlanValidity(newPlan.effectiveFrom, newPlan.effectiveTo)] }}</p>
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
import VueDatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';
import CloseIcon from '~icons/ri/close-large-line'
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ShowUpdateAlert } from '@/components/alerts/UpdateAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import type { useStudyPlan } from '@/composables/useStudyPlan';
import { useEducationLevel } from '@/composables/useEducationLevel';
import { type StudyPlanEditResponse, type StudyPlanRequest } from '@/interfaces/StudyPlan/StudyPlanInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type ApiError } from '@/interfaces/ApiError';
import { getStudyPlanValidity, STUDY_PLAN_VALIDITY_LABEL } from '@/utils/studyPlanValidity';

const {
    createRecord,
    updateRecord
} = inject("studyPlanContext") as ReturnType<typeof useStudyPlan>

//para saber qué esquema hereda el plan del nivel educativo
const { getOntetoEdit: getLevelToEdit } = useEducationLevel()

//PROPS Y EMITS
const props = defineProps<{
    modelValue: boolean
    plan?: StudyPlanEditResponse | null,
    educationLevels?: CatalogueSimpleResponse[],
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
const isEdit = computed(() => !!props.plan?.id)

//INICIALIZACIONES
const getInitialPlan = (): StudyPlanRequest => ({
    name: '',
    version: '',
    effectiveFrom: '',
    effectiveTo: null,
    educationLevelId: null as unknown as number,
    periodSchemeId: null,
})
const newPlan = ref<StudyPlanRequest>(getInitialPlan());

const fromEdit = ({ name, version, effectiveFrom, effectiveTo, educationLevelId, periodSchemeId }: StudyPlanEditResponse): StudyPlanRequest =>
    ({ name, version, effectiveFrom, effectiveTo, educationLevelId, periodSchemeId })

//al editar, limpiar vuelve a los valores guardados
const clean_form = () => {
    newPlan.value = props.plan ? fromEdit(props.plan) : getInitialPlan()
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (!isOpen) return
        newPlan.value = props.plan ? fromEdit(props.plan) : getInitialPlan()
    }
)

//ESQUEMA HEREDADO DEL NIVEL
const levelSchemeId = ref<number | null>(null)

const levelSchemeName = computed(() =>
    levelSchemeId.value ? props.periodSchemes?.find(ps => ps.id === levelSchemeId.value)?.name ?? null : null
)

const schemePlaceholder = computed(() =>
    levelSchemeName.value ? `Del nivel: ${levelSchemeName.value}` : 'Usar el esquema del nivel'
)

watch(() => newPlan.value.educationLevelId, async (levelId) => {
    levelSchemeId.value = null
    if (!levelId) return
    try {
        const level = await getLevelToEdit(levelId)
        //si mientras cargaba se cambió de nivel, se descarta la respuesta
        if (newPlan.value.educationLevelId === levelId) levelSchemeId.value = level.periodSchemeId
    } catch (error) {
        console.error('No se pudo obtener el esquema del nivel educativo', error)
    }
})

const closeModal = () => {
    show.value = false
}

const getName = (list: CatalogueSimpleResponse[] | undefined, id: number | null) => {
    if (!id) return EMPTY
    return list?.find(item => item.id === id)?.name ?? 'sin nombre'
}

const validateForm = (): string | null => {
    const { name, version, effectiveFrom, effectiveTo, educationLevelId } = newPlan.value

    if (!name) {
        return 'El nombre del plan es obligatorio'
    }
    if (name.length > 150) {
        return 'El nombre del plan no puede tener más de 150 caracteres'
    }
    if (!version) {
        return 'La versión del plan es obligatoria'
    }
    if (version.length > 30) {
        return 'La versión no puede tener más de 30 caracteres'
    }
    if (!educationLevelId) {
        return 'Selecciona un nivel educativo'
    }
    if (!effectiveFrom) {
        return 'La fecha de inicio de vigencia es obligatoria'
    }
    if (effectiveTo && effectiveTo < effectiveFrom) {
        return 'La fecha fin no puede ser anterior a la fecha de inicio'
    }
    return null
}

const saveData = async () => {
    //el datepicker deja '' o null al limpiar: el backend espera null para "sin fecha fin"
    const data: StudyPlanRequest = {
        ...newPlan.value,
        effectiveTo: newPlan.value.effectiveTo || null,
        periodSchemeId: newPlan.value.periodSchemeId || null,
    }
    if (props.plan?.id) {
        await updateRecord(props.plan.id, data)
    } else {
        await createRecord(data)
    }
}

const sendData = async () => {
    const validationError = validateForm()

    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const ok = props.plan?.id
        ? await ShowUpdateAlert(`${props.plan.name} (${props.plan.version})`, saveData)
        : await ShowCreateAlert(saveData)

    if (ok) closeModal()
}
</script>

<!-- sin scoped: la clase la recibe el DialogPanel, que vive dentro de BaseModalComponent -->
<style>
.modal-study-plan {
    width: 100%;
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 !important;
    background-color: var(--color-sixth) !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
}
</style>

<style scoped>
.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
}

.row_fields {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
}

.row_fields .input__ct {
    width: auto;
}

.row_fields .grow {
    flex: 1 1 220px;
}

.row_fields .small {
    flex: 0 1 160px;
}

.form-group label,
.input__ct label {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.hint {
    font-size: 12px;
    font-weight: 400;
    color: var(--color-text1);
}

.previsualizar {
    align-self: start;
}
</style>
