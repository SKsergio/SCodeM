<template>
    <BaseModalComponent v-model="show" :custom-class="'modal-plan-subjects'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <!-- CABECERA: plan + grados -->
        <header class="ps_header">
            <div class="ps_header__title">
                <span class="hint">Materias del plan</span>
                <h2>{{ plan?.name }} <span class="code_chip code_chip--accent">{{ plan?.version }}</span></h2>
                <span class="hint">{{ plan?.educationLevelName }}</span>
            </div>

            <nav class="degree_tabs" aria-label="Grados del nivel educativo">
                <button v-for="degree in degrees" :key="degree.id" type="button" class="degree_tab"
                    :class="{ 'degree_tab--active': degree.id === degreeId }" :aria-pressed="degree.id === degreeId"
                    @click="selectDegree(degree.id)">
                    {{ degree.name }}
                    <span class="degree_tab__count">{{ countByDegree[degree.id] ?? 0 }}</span>
                </button>
            </nav>
        </header>

        <p v-if="!loadingBase && !degrees.length" class="ps_empty ps_empty--block">
            El nivel educativo de este plan no tiene grados registrados. Crea grados para ese nivel y vuelve aquí.
        </p>

        <div v-else class="ps_body">

            <!-- IZQUIERDA: catálogo o configurador -->
            <section class="box_panel panel_col ps_panel ps_panel--side">

                <!-- generar la estructura de un ciclo -->
                <formGenerateStructure v-if="cycleToGenerate" :key="cycleToGenerate.id" :cycle="cycleToGenerate"
                    :subjects="records" :plan-scheme-name="plan?.periodSchemeName ?? null" :teachers="teachers"
                    :saving="generating" @cancel="cycleToGenerate = null" @confirm="confirmGenerate" />

                <!-- catálogo -->
                <template v-else-if="!editor">
                    <h3 class="section-title section-title--divided">
                        Catálogo de materias
                        <span class="hint">{{ catalogCount }}</span>
                    </h3>

                    <div class="search_box">
                        <IconSearch class="search_box__icon" />
                        <input v-model.trim="search" type="search" class="input_st" placeholder="Buscar materia..."
                            aria-label="Buscar materia" aria-describedby="ps-catalog-hint">
                    </div>
                    <span id="ps-catalog-hint" class="hint catalog_hint" aria-live="polite">{{ catalogHint }}</span>

                    <ul class="subject_list">
                        <li v-for="subject in visibleSubjects" :key="subject.id">
                            <button type="button" class="subject_pick" @click="startCreate(subject)">
                                <span class="subject_pick__name">{{ subject.name }}</span>
                                <IconAdd class="subject_pick__icon" />
                            </button>
                        </li>
                        <li v-if="!visibleSubjects.length && !loadingSubjects" class="ps_empty">
                            {{ searchTerm ? 'Ninguna materia coincide con la búsqueda.' : 'Todas las materias ya están en este grado.' }}
                        </li>
                    </ul>
                </template>

                <!-- configurador -->
                <template v-else>
                    <div class="editor_head">
                        <button type="button" class="editor_back" aria-label="Volver al catálogo" @click="cancelEditor">
                            <IconBack />
                        </button>
                        <div>
                            <span class="hint">{{ editor.id ? 'Editando' : 'Agregar a ' + currentDegreeName }}</span>
                            <h3 class="editor_head__name">{{ editor.subjectName }}</h3>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Tipo de curso</label>
                        <Multiselect v-model="form.courseTypeId" :options="courseTypes" valueProp="id" label="name"
                            class="custom-select-modal" :searchable="true" placeholder="Selecciona un tipo..."
                            noOptionsText="No hay tipos de curso" noResultsText="Sin resultados" />
                    </div>

                    <div class="row_fields">
                        <div class="input__ct small">
                            <label for="ps-order">Orden</label>
                            <input id="ps-order" class="input_st" type="number" min="1" step="1"
                                v-model.number="form.sortOrder">
                        </div>
                        <div class="input__ct small">
                            <label for="ps-hours">Horas/semana</label>
                            <input id="ps-hours" class="input_st" type="number" min="0" step="1" placeholder="—"
                                v-model.number="form.weeklyHours">
                        </div>
                        <div class="input__ct small">
                            <label for="ps-credits">U. valorativas</label>
                            <input id="ps-credits" class="input_st" type="number" min="0" step="1" placeholder="—"
                                v-model.number="form.creditUnits">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Esquema de periodos <span class="hint">(opcional)</span></label>
                        <Multiselect v-model="form.periodSchemeId" :options="periodSchemes ?? []" valueProp="id"
                            label="name" class="custom-select-modal" :searchable="true"
                            placeholder="Usar el esquema del plan" noOptionsText="La lista está vacía"
                            noResultsText="Sin resultados" />
                    </div>

                    <label class="switch_field" for="ps-mandatory">
                        <span class="switch_field__text">
                            <span class="switch_field__label">Materia obligatoria</span>
                            <span class="hint">Si se desactiva, la materia queda como optativa.</span>
                        </span>
                        <input type="checkbox" id="ps-mandatory" class="switch" role="switch"
                            v-model="form.isMandatory">
                    </label>

                    <div class="editor_actions">
                        <button type="button" class="act-btn act-btn--ghost" @click="cancelEditor">Cancelar</button>
                        <button type="button" class="act-btn act-btn--main" :disabled="saving" @click="saveEditor">
                            {{ saving ? 'Guardando...' : editor.id ? 'Guardar cambios' : 'Agregar a la malla' }}
                        </button>
                    </div>
                </template>
            </section>

            <!-- DERECHA: malla del grado -->
            <section class="box_panel panel_col ps_panel">
                <h3 class="section-title section-title--divided">
                    Malla de {{ currentDegreeName }}
                </h3>

                <div class="totals">
                    <span class="total_chip"><strong>{{ records.length }}</strong> materias</span>
                    <span class="total_chip"><strong>{{ totalHours }}</strong> h/semana</span>
                    <span class="total_chip"><strong>{{ totalCredits }}</strong> UV</span>
                </div>

                <planCycles v-if="!loadingBase" :cycles="degreeCycles" :total-subjects="degreeSubjects.length"
                    :active-id="cycleToGenerate?.id ?? null" :failed="cyclesFailed" @generate="startGenerate" />

                <p v-if="loading && !records.length" class="ps_empty">Cargando malla...</p>
                <p v-else-if="!records.length" class="ps_empty">
                    Este grado aún no tiene materias. Elige una del catálogo para empezar.
                </p>

                <TransitionGroup v-else tag="ol" name="cur" class="cur_list">
                    <li v-for="item in records" :key="item.id" class="cur_item"
                        :class="{ 'cur_item--editing': editor?.id === item.id, 'cur_item--new': item.id === lastSavedId }">
                        <span class="cur_item__order">{{ item.sortOrder }}</span>

                        <div class="cur_item__body">
                            <div class="cur_item__title">
                                <span class="cur_item__name">{{ item.subjectName }}</span>
                                <span class="code_chip">{{ item.subjectCode }}</span>
                            </div>
                            <div class="cur_item__meta">
                                <span>{{ item.courseTypeName }}</span>
                                <span>{{ item.weeklyHours ?? '—' }} h/sem</span>
                                <span>{{ item.creditUnits ?? '—' }} UV</span>
                                <span>{{ item.periodSchemeName ?? 'Esquema del plan' }}</span>
                            </div>
                        </div>

                        <span class="badge" :class="item.isMandatory ? 'badge--yes' : 'badge--no'">
                            {{ item.isMandatory ? 'Obligatoria' : 'Optativa' }}
                        </span>

                        <div class="actions">
                            <button class="btn btn-sm btn-icon btn-soft-primary" v-tooltip="$t('buttons.update')"
                                :aria-label="$t('buttons.update')" @click="startEdit(item.id)">
                                <IconPencil />
                            </button>
                            <button class="btn btn-sm btn-icon btn-soft-danger" v-tooltip="'Quitar de la malla'"
                                aria-label="Quitar de la malla" @click="removeItem(item.id)">
                                <IconDelete />
                            </button>
                        </div>
                    </li>
                </TransitionGroup>
            </section>
        </div>
    </BaseModalComponent>
</template>

<script lang="ts" setup>
import { computed, inject, reactive, ref, watch } from 'vue';
import Multiselect from '@vueform/multiselect';
import '@vueform/multiselect/themes/default.css';
import CloseIcon from '~icons/ri/close-large-line'
import IconSearch from '~icons/ri/search-line'
import IconAdd from '~icons/ri/add-circle-line'
import IconBack from '~icons/ri/arrow-left-line'
import IconPencil from '~icons/ri/pencil-line'
import IconDelete from '~icons/ri/delete-bin-line'
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import planCycles from './planCycles.vue';
import formGenerateStructure from './formGenerateStructure.vue';
import { StructureAlert } from '@/components/alerts/StructureAlert';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import type { useStudyPlan } from '@/composables/useStudyPlan';
import { useStudyPlanSubject } from '@/composables/useStudyPlanSubject';
import { useDegree } from '@/composables/useDegree';
import { useCourseType } from '@/composables/useCourseType';
import { useCatalogue } from '@/composables/useCatalogue';
import { useAcademicCycle } from '@/composables/useAcademicCycle';
import { useCourse } from '@/composables/useCourse';
import { useTeachers } from '@/composables/useTeachers';
import { type StudyPlanResponse } from '@/interfaces/StudyPlan/StudyPlanInterface';
import { type StudyPlanSubjectRequest, type StudyPlanSubjectSimpleResponse } from '@/interfaces/StudyPlan/StudyPlanSubjectInterface';
import { type CatalogueSimpleResponse } from '@/interfaces/Catalogues/CataloguesInterface';
import { type AcademicCycleResponse, type PlanCycle, type SubjectTeacher } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
import { type CourseSimpleResponse } from '@/interfaces/Course/CourseInterface';
import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';
import { type ApiError } from '@/interfaces/ApiError';

const props = defineProps<{
    modelValue: boolean
    plan: StudyPlanResponse | null
    periodSchemes?: CatalogueSimpleResponse[]
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
}>()

const show = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const closeModal = () => {
    show.value = false
}

//SERVICIOS
const { getOntetoEdit: getPlanToEdit } = inject("studyPlanContext") as ReturnType<typeof useStudyPlan>
//la malla de un grado se pide completa en una sola página
const planSubjects = useStudyPlanSubject(200)
const { records, loading, applyFilters, createRecord, updateRecord, deleteRecord, getOntetoEdit, getSelects } = planSubjects
const { getSelects: getDegrees } = useDegree()
const { getSelects: getCourseTypes } = useCourseType()
const { searchRecords: getSubjects } = useCatalogue<CatalogueSimpleResponse>('subjects')
const { getByStudyPlan, generateStructure } = useAcademicCycle()
const { getSelects: getCourses } = useCourse()
const { getSelects: getTeachers } = useTeachers()

//DATOS BASE
const loadingBase = ref(false)
const degrees = ref<CatalogueSimpleResponse[]>([])
const courseTypes = ref<CatalogueSimpleResponse[]>([])
//todas las materias del plan (id de grado y de materia): sirve para contadores y para no repetir
const planIndex = ref<StudyPlanSubjectSimpleResponse[]>([])

const degreeId = ref<number | null>(null)

const currentDegreeName = computed(() => degrees.value.find(d => d.id === degreeId.value)?.name ?? '')

const countByDegree = computed(() => {
    const counts: Record<number, number> = {}
    planIndex.value.forEach(ps => { counts[ps.degreeId] = (counts[ps.degreeId] ?? 0) + 1 })
    return counts
})

const refreshIndex = async () => {
    if (!props.plan) return
    planIndex.value = await getSelects(props.plan.id)
}

const loadDegree = async () => {
    if (!props.plan || !degreeId.value) return
    await applyFilters({ studyPlanId: props.plan.id, degreeId: degreeId.value })
}

const resetState = () => {
    degrees.value = []
    planIndex.value = []
    records.value = []
    degreeId.value = null
    subjects.value = []
    totalSubjects.value = 0
    search.value = ''
    editor.value = null
    lastSavedId.value = null
    cycles.value = []
    courses.value = []
    cyclesFailed.value = false
    cycleToGenerate.value = null
}

watch(() => props.modelValue, async (isOpen) => {
    if (!isOpen || !props.plan) return
    resetState()
    loadingBase.value = true
    try {
        //el nivel educativo solo viene en el DTO de edición del plan
        const planEdit = await getPlanToEdit(props.plan.id)
        const [degreeList, typeList] = await Promise.all([
            getDegrees(planEdit.educationLevelId),
            getCourseTypes(),
            refreshIndex(),
            loadCycles(),
        ])
        degrees.value = degreeList
        courseTypes.value = typeList

        const first = degreeList[0]
        if (first) {
            degreeId.value = first.id
            await loadDegree()
        }
    } catch (error) {
        ErrorAlert(error as ApiError)
    } finally {
        loadingBase.value = false
    }
})

const selectDegree = async (id: number) => {
    if (id === degreeId.value) return
    if (generating.value) return
    degreeId.value = id
    editor.value = null
    cycleToGenerate.value = null
    try {
        await loadDegree()
    } catch (error) {
        ErrorAlert(error as ApiError)
    }
}

//CATÁLOGO
const INITIAL_SUBJECTS = 10
const MIN_SEARCH = 3

const search = ref('')
const subjects = ref<CatalogueSimpleResponse[]>([])
const totalSubjects = ref(0)
const loadingSubjects = ref(false)

//con menos de 3 caracteres no se busca: se mantiene la lista inicial
const searchTerm = computed(() => search.value.length >= MIN_SEARCH ? search.value : '')

//materias que ya están en el grado seleccionado (el backend no permite repetirlas)
const usedSubjects = computed(() =>
    new Set(planIndex.value.filter(ps => ps.degreeId === degreeId.value).map(ps => ps.subjectId)))

const visibleSubjects = computed(() => {
    const available = subjects.value.filter(s => !usedSubjects.value.has(s.id))
    return searchTerm.value ? available : available.slice(0, INITIAL_SUBJECTS)
})

const availableTotal = computed(() => Math.max(0, totalSubjects.value - usedSubjects.value.size))

const catalogCount = computed(() => {
    if (loadingSubjects.value) return ''
    return searchTerm.value ? `${visibleSubjects.value.length} encontradas` : `${availableTotal.value} disponibles`
})

const catalogHint = computed(() => {
    if (loadingSubjects.value) return searchTerm.value ? 'Buscando...' : 'Cargando materias...'
    if (searchTerm.value) return ''
    if (search.value) return `Escribe al menos ${MIN_SEARCH} caracteres para buscar.`
    return availableTotal.value > INITIAL_SUBJECTS
        ? `Se muestran ${visibleSubjects.value.length} de ${availableTotal.value}. Busca para ver las demás.`
        : ''
})

let subjectsRequest = 0
const loadSubjects = async () => {
    const request = ++subjectsRequest
    const term = searchTerm.value
    try {
        const response = await getSubjects({
            page: 0,
            search: term,
            size: term ? 1000 : INITIAL_SUBJECTS + usedSubjects.value.size,
        })
        if (request !== subjectsRequest) return
        subjects.value = response.content
        if (!term) totalSubjects.value = response.totalElements
    } catch (error) {
        if (request === subjectsRequest) ErrorAlert(error as ApiError)
    } finally {
        if (request === subjectsRequest) loadingSubjects.value = false
    }
}

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch([searchTerm, usedSubjects], ([term], [oldTerm]) => {
    if (!degreeId.value || (term && term === oldTerm)) return
    clearTimeout(searchTimer)
    subjectsRequest++   //descarta la respuesta de la búsqueda anterior
    loadingSubjects.value = true
    searchTimer = setTimeout(loadSubjects, term ? 300 : 0)
})

//CONFIGURADOR
type EditorForm = Pick<StudyPlanSubjectRequest, 'sortOrder' | 'isMandatory' | 'periodSchemeId'> & {
    courseTypeId: number | null
    weeklyHours: number | null | ''
    creditUnits: number | null | ''
}

const editor = ref<{ id: number | null, subjectId: number, subjectName: string } | null>(null)
const saving = ref(false)
const lastSavedId = ref<number | null>(null)

//el tipo de curso se recuerda entre materias para cargar varias seguidas
const lastCourseTypeId = ref<number | null>(null)

const form = reactive<EditorForm>({
    courseTypeId: null,
    sortOrder: 1,
    weeklyHours: null,
    creditUnits: null,
    isMandatory: true,
    periodSchemeId: null,
})

const nextOrder = () => records.value.reduce((max, r) => Math.max(max, r.sortOrder), 0) + 1

const startCreate = (subject: CatalogueSimpleResponse) => {
    Object.assign(form, {
        courseTypeId: lastCourseTypeId.value,
        sortOrder: nextOrder(),
        weeklyHours: null,
        creditUnits: null,
        isMandatory: true,
        periodSchemeId: null,
    })
    editor.value = { id: null, subjectId: subject.id, subjectName: subject.name }
}

const startEdit = async (id: number) => {
    try {
        const data = await getOntetoEdit(id)
        Object.assign(form, {
            courseTypeId: data.courseTypeId,
            sortOrder: data.sortOrder,
            weeklyHours: data.weeklyHours,
            creditUnits: data.creditUnits,
            isMandatory: data.isMandatory,
            periodSchemeId: data.periodSchemeId,
        })
        const name = records.value.find(r => r.id === id)?.subjectName ?? ''
        cycleToGenerate.value = null
        editor.value = { id, subjectId: data.subjectId, subjectName: name }
    } catch (error) {
        ErrorAlert(error as ApiError)
    }
}

const cancelEditor = () => {
    editor.value = null
}

//un input number vacío llega como '' con v-model.number
const toNullable = (value: number | null | '') => (value === '' || value === null ? null : value)

const validate = (): string | null => {
    if (!form.courseTypeId) return 'Selecciona un tipo de curso'
    if (!Number.isInteger(form.sortOrder) || form.sortOrder < 1) return 'El orden debe ser un número entero desde 1'
    const hours = toNullable(form.weeklyHours)
    const credits = toNullable(form.creditUnits)
    if (hours !== null && hours < 0) return 'Las horas semanales no pueden ser negativas'
    if (credits !== null && credits < 0) return 'Las unidades valorativas no pueden ser negativas'
    return null
}

const saveEditor = async () => {
    if (!editor.value || !props.plan || !degreeId.value) return

    const validationError = validate()
    if (validationError) {
        ErrorAlert({ status: 400, message: validationError } as ApiError)
        return
    }

    const payload: StudyPlanSubjectRequest = {
        studyPlanId: props.plan.id,
        degreeId: degreeId.value,
        subjectId: editor.value.subjectId,
        courseTypeId: form.courseTypeId as number,
        sortOrder: form.sortOrder,
        weeklyHours: toNullable(form.weeklyHours),
        creditUnits: toNullable(form.creditUnits),
        isMandatory: form.isMandatory,
        periodSchemeId: form.periodSchemeId,
    }

    saving.value = true
    try {
        //create/update ya recargan la malla del grado (fetchAll con los filtros activos)
        if (editor.value.id) {
            await updateRecord(editor.value.id, payload)
            lastSavedId.value = editor.value.id
        } else {
            const subjectId = editor.value.subjectId
            await createRecord(payload)
            await refreshIndex()
            lastSavedId.value = planIndex.value.find(ps => ps.degreeId === degreeId.value && ps.subjectId === subjectId)?.id ?? null
        }
        lastCourseTypeId.value = payload.courseTypeId
        editor.value = null
    } catch (error) {
        ErrorAlert(error as ApiError)
    } finally {
        saving.value = false
    }
}

const removeItem = async (id: number) => {
    const removed = await ShowDeleteAlert(() => deleteRecord(id))
    if (!removed) return
    if (editor.value?.id === id) editor.value = null
    try {
        await refreshIndex()
    } catch (error) {
        console.error(error)
    }
}

//ESTRUCTURA DE LOS CICLOS (cursos y periodos)
const cycles = ref<AcademicCycleResponse[]>([])
const courses = ref<CourseSimpleResponse[]>([])
const teachers = ref<TeacherSimpleResponse[]>([])
const cyclesFailed = ref(false)
const cycleToGenerate = ref<PlanCycle | null>(null)
const generating = ref(false)

//si falla no impide editar la malla: solo se avisa en la sección de ciclos
const loadCycles = async () => {
    if (!props.plan) return
    try {
        [cycles.value, courses.value] = await Promise.all([getByStudyPlan(props.plan), getCourses()])
        cyclesFailed.value = false
    } catch (error) {
        cyclesFailed.value = true
    }
}

const degreeSubjects = computed(() => planIndex.value.filter(ps => ps.degreeId === degreeId.value))

const degreeCycles = computed<PlanCycle[]>(() => cycles.value
    .filter(cycle => cycle.degreeName === currentDegreeName.value)
    .map(cycle => {
        const names = courses.value.filter(c => c.academicCycleId === cycle.id).map(c => c.name)
        const generatedSubjects = degreeSubjects.value.filter(s => {
            const base = `${s.subjectName}-${cycle.code}`
            return names.some(name => name === base || name.startsWith(`${base}-`))
        }).length
        return { ...cycle, generatedSubjects }
    }))

const startGenerate = async (cycle: PlanCycle) => {
    try {
        if (!teachers.value.length) teachers.value = await getTeachers()
        editor.value = null
        cycleToGenerate.value = cycle
    } catch (error) {
        ErrorAlert(error as ApiError)
    }
}

const confirmGenerate = async (subjectTeachers: SubjectTeacher[]) => {
    if (!cycleToGenerate.value || generating.value) return
    generating.value = true
    try {
        const result = await generateStructure(cycleToGenerate.value.id, { teachers: subjectTeachers })
        cycleToGenerate.value = null
        await loadCycles()
        StructureAlert(result)
    } catch (error) {
        ErrorAlert(error as ApiError)
    } finally {
        generating.value = false
    }
}

//TOTALES
const totalHours = computed(() => records.value.reduce((sum, r) => sum + (r.weeklyHours ?? 0), 0))
const totalCredits = computed(() => records.value.reduce((sum, r) => sum + (r.creditUnits ?? 0), 0))
</script>

<style>
.modal-plan-subjects {
    width: 100%;
    max-width: min(1380px, 96vw);
    margin: 0 auto;
    padding: 0 !important;
    background-color: var(--color-sixth) !important;
    border: 1px solid var(--color-fourth) !important;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
}
</style>

<style scoped>
.catalog_hint {
    min-height: 18px;
    font-size: 12px;
}

/* ---------- cabecera ---------- */
.ps_header {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 28px 32px 0;
    font-family: var(--font-v2), system-ui, sans-serif;
}

.ps_header__title {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
}

.ps_header__title h2 {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-family: var(--font-decoration1);
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -.2px;
    color: var(--color-text-content);
}

.degree_tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.degree_tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    padding: 7px 14px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text1);
    background: var(--color-primary);
    font-family: inherit;
    border: 1px solid var(--color-fourth);
    border-radius: 999px;
    cursor: pointer;
    transition: border-color .2s ease, color .2s ease, background-color .2s ease;
}

.degree_tab:hover {
    color: var(--color-text-content);
    border-color: color-mix(in srgb, var(--color-eight) 50%, var(--color-fourth));
}

.degree_tab--active {
    color: var(--color-eight);
    border-color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 10%, var(--color-primary));
}

.degree_tab__count {
    min-width: 20px;
    padding: 0 6px;
    font-size: 11px;
    line-height: 18px;
    font-variant-numeric: tabular-nums;
    text-align: center;
    border-radius: 999px;
    background: var(--color-sixth);
}

.degree_tab--active .degree_tab__count {
    color: var(--color-on-brand, #fff);
    background: var(--color-eight);
}

/* ---------- cuerpo ---------- */
.ps_body {
    display: grid;
    grid-template-columns: minmax(320px, 2fr) 3fr;
    gap: 24px;
    padding: 20px 32px 32px;
}

.ps_panel {
    min-height: 460px;
}

/* el panel izquierdo no aporta altura a la fila: se ajusta al de la malla
   (que crece con su contenido, sin scroll) y el catálogo scrollea por dentro */
.ps_panel--side {
    contain: size;
    overflow: hidden;
}

.section-title .hint {
    float: right;
    text-transform: none;
    letter-spacing: 0;
    font-size: 12px;
}

.ps_empty {
    margin: 0;
    padding: 16px 0;
    font-size: 13px;
    color: var(--color-text1);
    text-align: center;
}

.ps_empty--block {
    padding: 40px 30px;
}

/* ---------- catálogo ---------- */
.search_box {
    position: relative;
}

.search_box__icon {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    color: var(--color-text1);
    pointer-events: none;
}

.search_box .input_st {
    width: 100%;
    padding-left: 36px;
}

.subject_list {
    list-style: none;
    margin: 0;
    padding: 0 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow-y: auto;
}

.subject_pick {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    font: inherit;
    font-size: 13px;
    text-align: left;
    color: var(--color-text-content);
    background: transparent;
    border: 1px dashed var(--color-lines);
    border-radius: 8px;
    cursor: pointer;
    transition: border-color .2s ease, background-color .2s ease;
}

.subject_pick:hover,
.subject_pick:focus-visible {
    outline: none;
    border-style: solid;
    border-color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 8%, transparent);
}

.subject_pick__icon {
    flex-shrink: 0;
    font-size: 18px;
    color: var(--color-text1);
    transition: color .2s ease, transform .2s ease;
}

.subject_pick:hover .subject_pick__icon,
.subject_pick:focus-visible .subject_pick__icon {
    color: var(--color-eight);
    transform: scale(1.15);
}

/* ---------- configurador ---------- */
.ps_panel:has(.editor_head) {
    overflow-y: auto;
}

.editor_head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--color-fourth);
    font-size: 12px;
}

.editor_head__name {
    margin: 0;
    font-family: var(--font-decoration1);
    font-size: 17px;
    font-weight: 700;
    color: var(--color-text-content);
}

.editor_back {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    font-size: 18px;
    color: var(--color-text-content);
    background: var(--color-sixth);
    border: 1px solid var(--color-fourth);
    border-radius: 50%;
    cursor: pointer;
}

.editor_back:hover {
    border-color: var(--color-eight);
    color: var(--color-eight);
}

.editor_actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: auto;
    padding-top: 6px;
}

/* ---------- malla ---------- */
.totals {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.total_chip {
    padding: 4px 12px;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--color-text1);
    border: 1px solid var(--color-fourth);
    border-radius: 999px;
}

.total_chip strong {
    color: var(--color-text-content);
}

.cur_list {
    position: relative;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.cur_item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 12px;
    border: 1px solid var(--color-fourth);
    border-left: 3px solid var(--color-fourth);
    border-radius: 10px;
    background: var(--color-primary);
    transition: border-color .2s ease, background-color .4s ease;
}

.cur_item:hover {
    border-left-color: var(--color-eight);
}

.cur_item--editing {
    border-color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 8%, var(--color-primary));
}

.cur_item--new {
    animation: cur-flash 1.6s ease;
}

@keyframes cur-flash {
    0% { background: color-mix(in srgb, var(--btn-success) 22%, var(--color-primary)); }
    100% { background: var(--color-primary); }
}

.cur_item__order {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--color-eight);
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-eight) 14%, transparent);
}

.cur_item__body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
}

.cur_item__title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.cur_item__name {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-content);
}

.cur_item__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12.5px;
    color: var(--color-text1);
}

.cur_item__meta span + span::before {
    content: '·';
    margin-right: 12px;
}

/* animación al entrar/salir de la malla */
.cur-enter-from,
.cur-leave-to {
    opacity: 0;
    transform: translateX(16px);
}

.cur-enter-active,
.cur-leave-active {
    transition: opacity .25s ease, transform .25s ease;
}

.cur-move {
    transition: transform .25s ease;
}

@media (max-width: 900px) {
    .ps_body {
        grid-template-columns: 1fr;
    }

    .ps_panel {
        min-height: 0;
    }

    .ps_panel--side {
        contain: none;
        max-height: 60vh;
    }
}

@media (prefers-reduced-motion: reduce) {
    .degree_tab,
    .subject_pick,
    .subject_pick__icon,
    .cur_item,
    .cur-enter-active,
    .cur-leave-active,
    .cur-move {
        transition: none;
    }

    .cur_item--new {
        animation: none;
    }
}
</style>
