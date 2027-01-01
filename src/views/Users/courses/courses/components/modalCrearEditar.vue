<template>
    <BaseModalComponent v-model="show" :title="$t(isEdit ? 'modals.course.edit' : 'modals.course.create')" :custom-class="'modal-width-pt theme-modal-manager'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container course_form">
            <!-- FORMULARIO -->
            <div class="form_wrapper">

                <!-- Asignacion -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Assignment</h3>

                    <div class="row_2">
                        <div class="form-group">
                            <label>Course Type</label>
                            <Multiselect v-model="newCourse.courseTypeId" class="custom-select-modal"
                                :options="props.courseTypes" valueProp="id" label="name" :searchable="true"
                                placeholder="Select a course type..." noOptionsText="The list is empty"
                                noResultsText="No results found" @change="onTypeChange" />
                        </div>

                        <div class="input__ct">
                            <label for="course-label">Label <span class="hint">(optional, max. 100)</span></label>
                            <input class="input_st" type="text" id="course-label" maxlength="100"
                                placeholder="E.g. Reposición 1" v-model.trim="newCourse.label">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Degree Detail
                            <span v-if="isEdit" class="hint">(cannot be changed)</span>
                            <span v-else-if="cycleOptional" class="hint">(optional for this course type)</span>
                        </label>
                        <Multiselect v-model="newCourse.academicCycleId" :options="props.academicCycle" valueProp="id"
                            label="fullName" class="custom-select-modal" :searchable="true" :disabled="isEdit"
                            placeholder="Select a specific degree..." noOptionsText="The list is empty"
                            noResultsText="No results found" />
                    </div>

                    <div class="row_2">
                        <div class="form-group">
                            <label>Teacher</label>
                            <Multiselect v-model="newCourse.teacherId" class="custom-select-modal"
                                :options="props.teachers" valueProp="id" label="fullName" :searchable="true"
                                placeholder="Select a teacher..." noOptionsText="The list is empty"
                                noResultsText="No results found" />
                        </div>

                        <div class="form-group">
                            <label>Subject
                                <span v-if="isReinforcement" class="hint">(taken from the original course)</span>
                                <span v-else-if="hasPeriods" class="hint">(the course has periods)</span>
                            </label>
                            <Multiselect v-model="newCourse.subjectId" class="custom-select-modal"
                                :options="props.subjects" valueProp="id" label="name" :searchable="true"
                                :disabled="hasPeriods || isReinforcement" @change="onSubjectChange"
                                placeholder="Select a subject..." noOptionsText="The list is empty"
                                noResultsText="No results found" />
                        </div>
                    </div>
                </section>

                <!-- Reposicion -->
                <section v-if="isReinforcement" class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Recovery</h3>

                    <div class="form-group">
                        <label>Original Course</label>
                        <Multiselect v-model="newCourse.parentId" class="custom-select-modal"
                            :options="parentOptions" valueProp="id" label="name" :searchable="true"
                            placeholder="Select the original course..." noOptionsText="The list is empty"
                            noResultsText="No results found" @change="onParentChange" />
                    </div>

                    <div class="input__ct">
                        <label for="recovery-percentage">Recovery Percentage <span class="hint">(greater than 0, up to 100)</span></label>
                        <input class="input_st" type="number" min="0" max="100" step="any" id="recovery-percentage"
                            v-model.number="newCourse.recoveryPercentage">
                        <span class="hint">Share of this course's grade that is added to the original course's grade.</span>
                    </div>
                </section>

                <!-- Periodo -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Course Period</h3>

                    <DateRangeField v-model:start-date="newCourse.startDate" v-model:end-date="newCourse.endDate"
                        :range="dateAvailable" :loading="loadingRange" :free="withoutCycle"
                        :empty-text="withoutCycle
                            ? 'Without a degree detail, the course needs its own start and end dates.'
                            : 'Select a degree detail to see the available date range.'" />
                </section>

                <!-- Evaluacion -->
                <section class="box_panel panel_col">
                    <h3 class="section-title section-title--divided">Evaluation</h3>

                    <div class="input__ct">
                        <label for="valority-unity">Valority Unity <span class="hint">(0 - 50)</span></label>
                        <input class="input_st" type="number" max="50" min="0" id="valority-unity"
                            v-model.number="newCourse.valorityUnity">
                    </div>

                    <div class="row_2">
                        <div class="input__ct">
                            <label for="evaluation-mode">Evaluation Mode <span class="hint">(max. 150)</span></label>
                            <input class="input_st" type="text" id="evaluation-mode" maxlength="150"
                                v-model.trim="newCourse.evaluationMode">
                        </div>

                        <div class="input__ct">
                            <label for="course-ability">Capacity <span class="hint">(students)</span></label>
                            <input class="input_st" type="number" min="1" step="1" id="course-ability"
                                v-model.number="newCourse.ability">
                        </div>
                    </div>
                </section>
            </div>

            <!-- PREVISUALIZADOR -->
            <aside class="previsualizar box_panel">
                <div class="expediente-header">
                    <h2>PREVIEW</h2>
                </div>

                <div class="expediente-content">
                    <div class="field-group">
                        <div class="field">
                            <label>Course Type</label>
                            <p>{{ selectedType?.name ?? EMPTY }}</p>
                        </div>
                        <div v-if="newCourse.label" class="field">
                            <label>Label</label>
                            <p>{{ newCourse.label }}</p>
                        </div>
                        <template v-if="isReinforcement">
                            <div class="field">
                                <label>Original Course</label>
                                <p>{{ getParentName(newCourse.parentId) }}</p>
                            </div>
                            <div class="field">
                                <label>Recovery Percentage</label>
                                <p>{{ isNumber(newCourse.recoveryPercentage) ? `${newCourse.recoveryPercentage}%` : EMPTY }}</p>
                            </div>
                        </template>
                        <div class="field">
                            <label>Degree Detail</label>
                            <p>{{ getAcademicCycleName(newCourse.academicCycleId) }}</p>
                        </div>
                        <div class="field">
                            <label>Teacher</label>
                            <p>{{ getTeacherName(newCourse.teacherId) }}</p>
                        </div>
                        <div class="field">
                            <label>Subject</label>
                            <p>{{ getSubjectName(newCourse.subjectId) }}</p>
                        </div>
                    </div>

                    <div class="divider"></div>

                    <div class="field-row">
                        <div class="field">
                            <label>Start Date</label>
                            <p>{{ newCourse.startDate || EMPTY }}</p>
                        </div>
                        <div class="field">
                            <label>End Date</label>
                            <p>{{ newCourse.endDate || EMPTY }}</p>
                        </div>
                    </div>

                    <div class="divider"></div>

                    <div class="field">
                        <label>Unity Value</label>
                        <p>{{ newCourse.valorityUnity ?? EMPTY }}</p>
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
import Multiselect from '@vueform/multiselect';
import CloseIcon from '~icons/ri/close-large-line'
import '@vueform/multiselect/themes/default.css';
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type AcademicCycleSimpleResponse } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';
import { computed, inject, ref, watch } from 'vue';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type ApiError } from '@/interfaces/ApiError';
import { type CourseEditResponse, type CourseRequest, type CourseSimpleResponse } from '@/interfaces/Course/CourseInterface';
import { type CourseTypeResponse } from '@/interfaces/Course/CourseTypeInterface';
import { useCourse } from '@/composables/useCourse';
import { useAcademicCycle } from '@/composables/useAcademicCycle';
import { usePeriod } from '@/composables/usePeriod';
import DateRangeField from '@/components/generics/DateRangeField.vue';
import { getDateRangeError } from '@/utils/dateRange';

//inyeccion de funciones del contexto del curso (instancia compartida con la vista)
const {
    createRecord,
    updateRecord
} = inject("courseContext") as ReturnType<typeof useCourse>

//instancia propia del modal, solo se usa para consultar el rango de fechas
const { getRangeDates, dateAvailable } = useAcademicCycle()
const { getSelects: getPeriodsOfCourse } = usePeriod()
//instancia propia para no activar el loading de la tabla
const { getSelects: getCourses, getDetail: getCourseDetail } = useCourse()

//PROPS Y EMITS
const props = defineProps<{
    modelValue: boolean
    course?: CourseEditResponse
    academicCycle?: AcademicCycleSimpleResponse[]
    courseTypes?: CourseTypeResponse[]
    teachers?: TeacherSimpleResponse[]
    subjects?: CatalogueSimpleResponse[]
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'emitido', value: boolean): void
}>()

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const EMPTY = '—'
const isEdit = computed(() => !!props.course?.id)

//INICIALIZACIONES
const getInitialCourse = (): CourseRequest => ({
    valorityUnity: null as unknown as number,
    evaluationMode: "",
    label: null,
    recoveryPercentage: null,
    ability: null,
    courseTypeId: null,
    parentId: null,
    studyPlanSubjectId: null,
    academicCycleId: null,
    teacherId: null,
    subjectId: null,
    startDate: "",
    endDate: "",
})
const newCourse = ref<CourseRequest>(getInitialCourse());

const clean_form = () => {
    if (!props.course) {
        newCourse.value = getInitialCourse()
        return
    }
    const { id, ...courseData } = props.course;
    newCourse.value = {
        ...courseData,
        evaluationMode: courseData.evaluationMode ?? "",
        startDate: courseData.startDate ?? "",
        endDate: courseData.endDate ?? "",
    }
}

//REGLAS SEGUN EL TIPO DE CURSO
const selectedType = computed(() => props.courseTypes?.find(t => t.id === newCourse.value.courseTypeId))
const isReinforcement = computed(() => !!selectedType.value?.isReinforcement)
const cycleOptional = computed(() => selectedType.value?.requireCycle === false)
const withoutCycle = computed(() => cycleOptional.value && !newCourse.value.academicCycleId)

//solo cuando el usuario cambia el tipo, no al cargar el curso a editar
const onTypeChange = (typeId: number | null) => {
    const type = props.courseTypes?.find(t => t.id === typeId)
    if (type) newCourse.value.evaluationMode = type.defaultEvaluationMode
    if (!type?.isReinforcement) {
        newCourse.value.parentId = null
        newCourse.value.recoveryPercentage = null
    }
}

const onSubjectChange = () => {
    newCourse.value.studyPlanSubjectId = null
}

//CURSO ORIGINAL DE LA REPOSICION
const courses = ref<CourseSimpleResponse[]>([])
const parentOptions = computed(() => courses.value.filter(c => c.id !== props.course?.id))

const loadCourses = async () => {
    try {
        courses.value = await getCourses()
    } catch (error) {
        ErrorAlert(error as ApiError)
    }
}

//la reposición siempre es de la misma materia que el curso original
const loadingParent = ref(false)
const onParentChange = async (parentId: number | null) => {
    if (!parentId) return

    loadingParent.value = true
    try {
        const parent = await getCourseDetail(parentId)
        if (newCourse.value.parentId !== parentId) return

        if (props.courseTypes?.find(t => t.id === parent.courseType.id)?.isReinforcement) {
            newCourse.value.parentId = null
            ErrorAlert({ status: 400, message: 'The original course cannot be another recovery course' } as ApiError)
            return
        }
        if (newCourse.value.subjectId !== parent.subject.id) {
            newCourse.value.subjectId = parent.subject.id
            onSubjectChange()
        }
    } catch (error) {
        if (newCourse.value.parentId === parentId) newCourse.value.parentId = null
        ErrorAlert(error as ApiError)
    } finally {
        loadingParent.value = false
    }
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) loadCourses()

        if (isOpen && props.course) {
            clean_form()
            checkPeriods(props.course.id);
        } else {
            newCourse.value = getInitialCourse()
            hasPeriods.value = false
        }
    }
)

const hasPeriods = ref(false)

const checkPeriods = async (courseId: number) => {
    hasPeriods.value = false
    try {
        const periods = await getPeriodsOfCourse(courseId)
        hasPeriods.value = periods.length > 0
    } catch (error) {
        console.error('Error al obtener los periodos del curso:', error);
    }
}

//RANGO DE FECHAS DISPONIBLES
const loadingRange = ref(false)

const findDateRange = async (academicCycleId: number | null) => {
    dateAvailable.value = undefined
    if (!academicCycleId) return

    loadingRange.value = true
    try {
        await getRangeDates(academicCycleId)
    } catch (error) {
        console.error('Error al obtener las fechas disponibles:', error);
        ErrorAlert(error as ApiError)
    } finally {
        loadingRange.value = false
    }

    //si mientras se esperaba la respuesta el usuario cambio de grado, se descarta
    if (newCourse.value.academicCycleId !== academicCycleId) {
        dateAvailable.value = undefined
    }
}

watch(() => newCourse.value.academicCycleId, findDateRange)

const closeModal = () => {
    show.value = false
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && !Number.isNaN(value)

const validateForm = (): string | null => {
    if (!selectedType.value) {
        return 'Select a course type'
    }
    if (!newCourse.value.academicCycleId && !cycleOptional.value) {
        return 'Select a degree detail'
    }
    if (isReinforcement.value) {
        if (loadingParent.value) {
            return 'The original course is still loading'
        }
        if (!newCourse.value.parentId) {
            return 'Select the original course'
        }
        const recovery = newCourse.value.recoveryPercentage
        if (!isNumber(recovery) || recovery <= 0 || recovery > 100) {
            return 'Recovery Percentage must be greater than 0 and up to 100'
        }
    }
    if (!newCourse.value.teacherId) {
        return 'Select a teacher'
    }
    if (!newCourse.value.subjectId) {
        return 'Select a subject'
    }
    if (!newCourse.value.startDate || !newCourse.value.endDate) {
        return 'Start date and end date are required'
    }
    if (!withoutCycle.value && !dateAvailable.value) {
        return 'The available date range for this degree could not be loaded'
    }
    const dateError = getDateRangeError(newCourse.value.startDate, newCourse.value.endDate, dateAvailable.value)
    if (dateError) {
        return dateError
    }
    const unity = newCourse.value.valorityUnity
    if (unity === null || unity === undefined || Number.isNaN(unity)) {
        return 'Valority Unity is required'
    }
    if (unity < 0 || unity > 50) {
        return 'Valority Unity must be between 0 and 50'
    }
    if (!newCourse.value.evaluationMode) {
        return 'Evaluation Mode is required'
    }
    const ability = newCourse.value.ability
    if (!isNumber(ability) || !Number.isInteger(ability) || ability < 1) {
        return 'Capacity must be a whole number of at least 1'
    }
    return null
}

const saveData = async () => {
    const payload: CourseRequest = { ...newCourse.value, label: newCourse.value.label || null }
    try {
        if (props.course?.id) {
            await updateRecord(props.course.id, payload)
        } else {
            await createRecord(payload)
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

const getAcademicCycleName = (id: number | null) => {
    if (!id) return EMPTY
    return props.academicCycle?.find(dg => dg.id === id)?.fullName ?? "sin nombre"
}

const getParentName = (id: number | null) => {
    if (!id) return EMPTY
    return courses.value.find(c => c.id === id)?.name ?? "sin nombre"
}

const getSubjectName = (id: number | null) => {
    if (!id) return EMPTY
    return props.subjects?.find(sb => sb.id === id)?.name ?? "sin nombre"
}

const getTeacherName = (id: number | null) => {
    if (!id) return EMPTY
    return props.teachers?.find(tc => tc.id === id)?.fullName ?? "sin nombre"
}
</script>

<style scoped>
.modal-width-pt {
    width: 100%;
    max-width: 1000px;
    margin: 0 auto;
}

.theme-modal-manager {
    background-color: var(--color-sixth) !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
    padding: 0 !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
}

/* previsualizador */
.previsualizar {
    position: sticky;
    top: 0;
    align-self: start;
}

.previsualizar .field-group {
    gap: 12px;
}

@media (max-width: 860px) {
    .course_form {
        grid-template-columns: 1fr;
        padding: 20px;
    }
}
</style>
