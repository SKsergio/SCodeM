<template>
    <BaseModalComponent v-model="show" :title="$t(isEdit ? 'modals.courseType.edit' : 'modals.courseType.create')"
        :custom-class="'modal-course-type'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container">
            <!-- FORMULARIO -->
            <div class="form_wrapper">

                <!-- Identificación -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Identificación</h3>

                    <div class="row_fields">
                        <div class="input__ct grow">
                            <label for="ct-name">Nombre <span class="hint">(máx. 100)</span></label>
                            <input class="input_st" type="text" id="ct-name" maxlength="100"
                                placeholder="Ej. Curso regular" v-model.trim="newType.name">
                        </div>

                        <div class="input__ct small">
                            <label for="ct-code">Código <span class="hint">(máx. 25)</span></label>
                            <input class="input_st" type="text" id="ct-code" maxlength="25"
                                placeholder="Ej. REG" v-model.trim="newType.code">
                        </div>
                    </div>

                    <div class="input__ct full">
                        <label for="ct-mode">Modo de evaluación por defecto <span class="hint">(máx. 50)</span></label>
                        <input class="input_st" type="text" id="ct-mode" maxlength="50" list="ct-mode-options"
                            placeholder="Ej. NUMERICO" v-model.trim="newType.defaultEvaluationMode">
                        <!-- sugiere los modos que ya usan otros tipos de curso -->
                        <datalist id="ct-mode-options">
                            <option v-for="mode in knownModes" :key="mode" :value="mode" />
                        </datalist>
                    </div>
                </section>

                <!-- Comportamiento -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Comportamiento</h3>

                    <div class="option_list">
                        <label v-for="opt in options" :key="opt.key" class="option_tile" :for="`ct-${opt.key}`">
                            <span class="option_tile__icon">
                                <component :is="opt.icon" />
                            </span>
                            <span class="option_tile__text">
                                <span class="option_tile__title">{{ opt.title }}</span>
                                <span class="option_tile__desc">{{ opt.description }}</span>
                            </span>
                            <input type="checkbox" class="switch" role="switch" :id="`ct-${opt.key}`"
                                v-model="newType[opt.key]">
                        </label>
                    </div>
                </section>
            </div>

            <!-- PREVISUALIZADOR -->
            <aside class="previsualizar box_panel">
                <div class="expediente-header">
                    <h2>PREVIEW</h2>
                </div>

                <div class="preview_card">
                    <span class="code_chip code_chip--accent">{{ newType.code ? newType.code.toUpperCase() : 'CÓDIGO' }}</span>
                    <p class="preview_card__name">{{ newType.name ? newType.name.toUpperCase() : EMPTY }}</p>
                    <p class="preview_card__mode">
                        <span class="hint">Evaluación:</span>
                        {{ newType.defaultEvaluationMode ? newType.defaultEvaluationMode.toUpperCase() : EMPTY }}
                    </p>

                    <div class="divider"></div>

                    <ul class="flag_list">
                        <li v-for="opt in options" :key="opt.key" class="flag_item"
                            :class="{ 'flag_item--on': newType[opt.key] }">
                            <component :is="newType[opt.key] ? CheckIcon : CrossIcon" class="flag_item__icon" />
                            {{ opt.title }}
                        </li>
                    </ul>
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
import { computed, inject, ref, watch, type Component } from 'vue';
import CloseIcon from '~icons/ri/close-large-line'
import CycleIcon from '~icons/ri/calendar-schedule-line'
import ReinforcementIcon from '~icons/ri/lifebuoy-line'
import CertificateIcon from '~icons/ri/award-line'
import CheckIcon from '~icons/ri/checkbox-circle-fill'
import CrossIcon from '~icons/ri/close-circle-line'
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ShowUpdateAlert } from '@/components/alerts/UpdateAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import type { useCourseType } from '@/composables/useCourseType';
import { type CourseTypeRequest, type CourseTypeResponse } from '@/interfaces/Course/CourseTypeInterface';
import { type ApiError } from '@/interfaces/ApiError';

const {
    records,
    createRecord,
    updateRecord
} = inject("courseTypeContext") as ReturnType<typeof useCourseType>

const props = defineProps<{
    modelValue: boolean
    courseType?: CourseTypeResponse | null
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
}>()

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const EMPTY = '—'
const isEdit = computed(() => !!props.courseType?.id)

type BooleanKey = 'requireCycle' | 'isReinforcement' | 'issuesCertificate'

//opciones booleanas del tipo de curso
const options: { key: BooleanKey, title: string, description: string, icon: Component }[] = [
    {
        key: 'requireCycle',
        title: 'Requiere ciclo académico',
        description: 'Los cursos de este tipo deben pertenecer a un ciclo académico.',
        icon: CycleIcon
    },
    {
        key: 'isReinforcement',
        title: 'Curso de refuerzo',
        description: 'Se usa para recuperación o apoyo, no como curso regular.',
        icon: ReinforcementIcon
    },
    {
        key: 'issuesCertificate',
        title: 'Emite certificado',
        description: 'Al aprobarlo, el estudiante obtiene un certificado.',
        icon: CertificateIcon
    },
]

//modos de evaluación que ya existen en la página cargada, como sugerencias
const knownModes = computed(() =>
    [...new Set(records.value.map(r => r.defaultEvaluationMode).filter(Boolean))]
)

//INICIALIZACIONES
const getInitialType = (): CourseTypeRequest => ({
    name: '',
    code: '',
    defaultEvaluationMode: '',
    requireCycle: false,
    isReinforcement: false,
    issuesCertificate: false,
})
const newType = ref<CourseTypeRequest>(getInitialType());

const fromResponse = ({ name, code, defaultEvaluationMode, requireCycle, isReinforcement, issuesCertificate }: CourseTypeResponse): CourseTypeRequest =>
    ({ name, code, defaultEvaluationMode, requireCycle, isReinforcement, issuesCertificate })

//al editar, limpiar vuelve a los valores guardados
const clean_form = () => {
    newType.value = props.courseType ? fromResponse(props.courseType) : getInitialType()
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) clean_form()
    }
)

const closeModal = () => {
    show.value = false
}

const validateForm = (): string | null => {
    const { name, code, defaultEvaluationMode } = newType.value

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
    if (!defaultEvaluationMode) {
        return 'El modo de evaluación por defecto es obligatorio'
    }
    if (defaultEvaluationMode.length > 50) {
        return 'El modo de evaluación no puede tener más de 50 caracteres'
    }
    return null
}

const saveData = async () => {
    if (props.courseType?.id) {
        await updateRecord(props.courseType.id, newType.value)
    } else {
        await createRecord(newType.value)
    }
}

const sendData = async () => {
    const validationError = validateForm()

    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const ok = props.courseType?.id
        ? await ShowUpdateAlert(props.courseType.code, saveData)
        : await ShowCreateAlert(saveData)

    if (ok) closeModal()
}
</script>

<style>
.modal-course-type {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 0 !important;
    background-color: var(--color-sixth) !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
}
</style>

<style scoped>
.previsualizar {
    align-self: start;
}

.preview_card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 4px 2px;
}

.preview_card .code_chip {
    align-self: flex-start;
}

.preview_card__name {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--color-text-content);
    overflow-wrap: anywhere;
}

.preview_card__mode {
    margin: 0;
    font-size: 13px;
    color: var(--color-text-content);
}
</style>
