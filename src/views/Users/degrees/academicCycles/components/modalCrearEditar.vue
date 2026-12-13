<template>
    <BaseModalComponent v-model="show" :title="$t(props.academicCycle ? 'modals.cycle.edit' : 'modals.cycle.create')" :custom-class="'modal-width-pt theme-modal-manager'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container">
            <div class="form_wrapper box_panel">

                <section class="selects_modal">
                    <div class="form-group">
                        <label>Academic Degree</label>

                        <Multiselect v-model="newAcademicCycle.degreeId" :options="props.degrees" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true" placeholder="select a degree..."
                            noOptionsText="The list is empty" noResultsText="No results found" />
                    </div>

                    <div class="form-group">
                        <label>Section</label>
                        <Multiselect v-model="newAcademicCycle.sectionId" class="custom-select-modal"
                            :options="props.sections" valueProp="id" label="name" :searchable="true"
                            placeholder="select a section..." />
                    </div>

                    <div class="form-group">
                        <label>Tutor in charge</label>
                        <Multiselect v-model="newAcademicCycle.tutorId" class="custom-select-modal"
                            :options="props.tutors" valueProp="id" label="fullName" :searchable="true"
                            placeholder="select a tutor..." />
                    </div>

                    <div class="form-group" v-if="usesStudyPlan">
                        <label>Study Plan</label>
                        <Multiselect v-model="newAcademicCycle.studyPlanId" class="custom-select-modal"
                            :options="studyPlanOptions" valueProp="id" label="label" :searchable="true"
                            :loading="loadingPlans" placeholder="select a study plan..."
                            noOptionsText="El nivel del grado no tiene planes de estudio" noResultsText="No results found" />
                    </div>
                </section>

                <section class="inputs_modal">
                    <div class="input__ct">
                        <label for="ability">Start Date</label>
                        <VueDatePicker v-model="newAcademicCycle.startDate" locale="es" format="yyyy-MM-dd"
                            model-type="yyyy-MM-dd" :teleport="true" class="picker" :enable-time-picker="false"
                            auto-apply />
                    </div>

                    <div class="input__ct">
                        <label for="year">End Date</label>
                        <VueDatePicker v-model="newAcademicCycle.endDate" locale="es" format="yyyy-MM-dd"
                            model-type="yyyy-MM-dd" :teleport="true" class="picker" :enable-time-picker="false"
                            auto-apply />
                    </div>
                </section>

                <section class="inputs_modal">
                    <div class="input__ct">
                        <label for="ability">Ability</label>
                        <input class="input_st" type="number" max="50" min="0" id="ability"
                            v-model.number="newAcademicCycle.ability">
                    </div>
                </section>
            </div>

            <div class="previsualizar box_panel">
                <div class="expediente-header">
                    <h2>Previewer</h2>
                </div>

                <div class="expediente-content">
                    <div class="field-group">
                        <div class="field-row">
                            <div class="field">
                                <label>Degree Name</label>
                                <p>{{ getDegreeName(newAcademicCycle.degreeId) }}</p>
                            </div>
                            <div class="field">
                                <label>Section Name</label>
                                <p>{{ getSectionName(newAcademicCycle.sectionId) }}</p>
                            </div>
                            <div class="field">
                                <label>Tutor Name</label>
                                <p>{{ getTutorName(newAcademicCycle.tutorId) }}</p>
                            </div>
                            <div class="field" v-if="usesStudyPlan">
                                <label>Study Plan</label>
                                <p>{{ getStudyPlanName(newAcademicCycle.studyPlanId) }}</p>
                            </div>
                        </div>
                    </div>

                    <div class="divider"></div>

                    <div class="field-group">
                        <div class="field-row">
                            <div class="field half">
                                <label>Fecha Inicio</label>
                                <p>{{ newAcademicCycle.startDate }}</p>
                            </div>

                            <div class="field half">
                                <label>Fecha Fin</label>
                                <p>{{ newAcademicCycle.endDate }}</p>
                            </div>
                        </div>
                    </div>

                    <div class="field-group">
                        <div class="field-row">
                            <div class="field half">
                                <label>Ability</label>
                                <p>{{ newAcademicCycle.ability }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <section class="btn_section">
            <BtnSaveComponent @save_click="sendData"></BtnSaveComponent>
            <BtnCleanComponent @clean_click="clean_form"></BtnCleanComponent>
            <BtnCancelComponent @cancel_click="closeModal"></BtnCancelComponent>
        </section>
    </BaseModalComponent>

</template>

<script lang="ts" setup>

import Multiselect from '@vueform/multiselect';
import CloseIcon from '~icons/ri/close-large-line'
import '@vueform/multiselect/themes/default.css';
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type AcademicCycleEditResponse, type AcademicCycleRequest } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';
import { computed, inject, ref, watch } from 'vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import type { useAcademicCycle } from '@/composables/useAcademicCycle';
import { useDegree } from '@/composables/useDegree';
import { useEducationLevel } from '@/composables/useEducationLevel';
import { useStudyPlan } from '@/composables/useStudyPlan';
import { type StudyPlanSimpleResponse } from '@/interfaces/StudyPlan/StudyPlanInterface';
import { type ApiError } from '@/interfaces/ApiError';

//inyeccion de funcines
const {
    createRecord,
    updateRecord
} = inject("academicCycleContext") as ReturnType<typeof useAcademicCycle>

//para saber si el nivel educativo del grado usa planes de estudio
const { getOntetoEdit: getDegreeToEdit } = useDegree()
const { getOntetoEdit: getLevelToEdit } = useEducationLevel()
const { getSelects: getStudyPlans } = useStudyPlan()

//PROPS Y EMITS
const props = defineProps<{
    modelValue: boolean
    academicCycle?: AcademicCycleEditResponse | null
    degrees?: CatalogueSimpleResponse[]
    sections?: CatalogueSimpleResponse[]
    tutors?: TeacherSimpleResponse[]
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'emitido', value: boolean): void
}>()

const currentYear = computed(() => new Date().getFullYear())

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

//INICIALIZACIONES
const getInitialAcademicCycle = (): AcademicCycleRequest => ({
    ability: null as unknown as number,
    startDate: '',
    endDate: '',
    degreeId: null,
    tutorId: null,
    sectionId: null,
    studyPlanId: null
})
const newAcademicCycle = ref<AcademicCycleRequest>(getInitialAcademicCycle());

const clean_form = () => {
    newAcademicCycle.value = getInitialAcademicCycle()
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            if (isOpen && props.academicCycle) {

                const { ...cleanData } = props.academicCycle;

                newAcademicCycle.value = {
                    ...cleanData,
                    studyPlanId: cleanData.studyPlanId ?? null,
                };
            } else {
                clean_form();
            }
        } else {
            clean_form()
        }
    }
)

//PLAN DE ESTUDIOS: obligatorio solo si el nivel del grado lo usa, y debe ser de ese mismo nivel
const usesStudyPlan = ref(false)
const loadingPlans = ref(false)
const studyPlans = ref<StudyPlanSimpleResponse[]>([])

const studyPlanOptions = computed(() =>
    studyPlans.value.map(sp => ({ id: sp.id, label: `${sp.name} (${sp.version})` }))
)

watch(() => newAcademicCycle.value.degreeId, async (degreeId) => {
    usesStudyPlan.value = false
    studyPlans.value = []
    if (!degreeId) {
        newAcademicCycle.value.studyPlanId = null
        return
    }
    loadingPlans.value = true
    try {
        const degree = await getDegreeToEdit(degreeId)
        const level = await getLevelToEdit(degree.educationLevelId)
        const plans = level.usesStudyPlan ? await getStudyPlans(degree.educationLevelId) : []
        //si mientras cargaba se cambió de grado, se descarta la respuesta
        if (newAcademicCycle.value.degreeId !== degreeId) return

        usesStudyPlan.value = level.usesStudyPlan
        studyPlans.value = plans
        //el backend rechaza un plan si el nivel no lo usa o si es de otro nivel
        const planId = newAcademicCycle.value.studyPlanId
        if (planId && !plans.some(sp => sp.id === planId)) {
            newAcademicCycle.value.studyPlanId = null
        }
    } catch (error) {
        console.error('No se pudo obtener el plan de estudios del grado', error)
    } finally {
        if (newAcademicCycle.value.degreeId === degreeId) loadingPlans.value = false
    }
}, { immediate: true })

const getStudyPlanName = (id: number | null) => {
    if (!id) return
    return studyPlanOptions.value.find(sp => sp.id === id)?.label ?? "sin nombre"
}

const closeModal = () => {
    show.value = false
}

const validateForm = (): string | null => {
    // Validar campos requeridos no estén vacíos
    if (!newAcademicCycle.value.degreeId) {
        return 'Selecciona un grado académico'
    }
    if (!newAcademicCycle.value.sectionId) {
        return 'Selecciona una sección'
    }
    if (!newAcademicCycle.value.tutorId) {
        return 'Selecciona un tutor'
    }
    if (usesStudyPlan.value && !newAcademicCycle.value.studyPlanId) {
        return 'Selecciona un plan de estudios'
    }

    // Validar que ability no esté vacío y no sea mayor a 50
    if (newAcademicCycle.value.ability === null || newAcademicCycle.value.ability === undefined) {
        return 'La capacidad es requerida'
    }
    if (newAcademicCycle.value.ability > 50) {
        return 'La capacidad no puede ser mayor a 50'
    }
    if (newAcademicCycle.value.ability < 0) {
        return 'La capacidad no puede ser menor a 0'
    }


    //VALIDAR QUE LAS FECHAS NO ESTEN VACIAS
    if (!newAcademicCycle.value.startDate) {
        return 'Selecciona una fecha de inicio'
    }
    if (!newAcademicCycle.value.endDate) {
        return 'Selecciona una fecha de fin'
    }

    return null
}

const saveData = async () => {
    try {
        if (props.academicCycle?.id) {
            await updateRecord(props.academicCycle.id, newAcademicCycle.value)
        } else {
            await createRecord(newAcademicCycle.value)
        }
    } catch (error) {
        console.log("ocurrio un error: " + error);
        throw error;
    }
}

const sendData = async () => {
    const validationError = validateForm()

    if (validationError) {
        const errorObj: ApiError = {
            status: 400,
            message: validationError,
        }
        ErrorAlert(errorObj)
        return
    }

    const ok = await ShowCreateAlert(saveData)

    if (ok) {
        closeModal()
        emit('emitido', true)
    }
}

//obtener los nombres por id
const getDegreeName = (id: number | null) => {
    if (!id) return
    let degreeCurrent = props.degrees?.find(dg => dg.id === id)
    if (degreeCurrent) {
        return degreeCurrent?.name
    } else {
        return "sin nombre";
    }
}

const getSectionName = (id: number | null) => {
    if (!id) return
    let degreeCurrent = props.sections?.find(dg => dg.id === id)
    if (degreeCurrent) {
        return degreeCurrent?.name
    } else {
        return "sin nombre";
    }
}

const getTutorName = (id: number | null) => {
    if (!id) return
    let degreeCurrent = props.tutors?.find(dg => dg.id === id)
    if (degreeCurrent) {
        return degreeCurrent?.fullName
    } else {
        return "sin nombre";
    }
}
</script>

<style scoped>
.inputs_modal {
    display: flex;
    flex-direction: row;
    justify-content: center;
    gap: 10px;
}

.inputs_modal > .input__ct {
    flex: 1;
}
</style>

<style>
.modal-width-pt {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
}

.theme-modal-manager {
    background-color: var(--color-sixth) !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
    padding: 0 !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
}
</style>