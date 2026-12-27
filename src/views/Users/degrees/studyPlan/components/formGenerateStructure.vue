<template>
    <!-- Paso previo a generar: muestra qué se va a crear y permite asignar docentes -->
    <form class="gen" @submit.prevent="submit">
        <header class="gen__head">
            <span class="hint">Generar estructura</span>
            <h3 class="gen__name">{{ cycle.fullName }}</h3>
            <span class="hint">
                {{ formatDate(cycle.startDate) }} al {{ formatDate(cycle.endDate) }}. Los periodos se reparten en partes
                iguales entre esas fechas.
            </span>
        </header>

        <ul class="gen__list">
            <li v-for="subject in subjects" :key="subject.id" class="gen__item">
                <label :for="`gen-teacher-${subject.id}`" class="gen__subject">{{ subject.subjectName }}</label>
                <span class="hint">Esquema: {{ subject.periodSchemeName ?? planSchemeName ?? 'el del nivel educativo' }}</span>
                <select :id="`gen-teacher-${subject.id}`" v-model="teacherBySubject[subject.id]" class="input_st"
                    :disabled="saving">
                    <option :value="undefined">Tutor: {{ cycle.tutorName }}</option>
                    <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ teacher.fullName }}</option>
                </select>
            </li>
        </ul>

        <p class="gen__warning">
            Se genera una sola vez. Revisa los esquemas antes: cambiarlos después no actualiza los cursos ya creados.
        </p>

        <div class="gen__actions">
            <button type="button" class="act-btn act-btn--ghost" :disabled="saving" @click="emit('cancel')">Cancelar</button>
            <button type="submit" class="act-btn act-btn--main" :disabled="saving || !subjects.length">
                {{ saving ? 'Generando...' : `Generar ${subjects.length} ${subjects.length === 1 ? 'curso' : 'cursos'}` }}
            </button>
        </div>
    </form>
</template>

<script lang="ts" setup>
import { reactive } from 'vue';
import { formatDate } from '@/utils/FormatDates';
import { type PlanCycle, type SubjectTeacher } from '@/interfaces/AcademicCycle/AcademicCycleInterface';
import { type StudyPlanSubjectResponse } from '@/interfaces/StudyPlan/StudyPlanSubjectInterface';
import { type TeacherSimpleResponse } from '@/interfaces/Teacher/TeacherInterface';

const props = defineProps<{
    cycle: PlanCycle
    subjects: StudyPlanSubjectResponse[]
    planSchemeName: string | null
    teachers: TeacherSimpleResponse[]
    saving: boolean
}>();

const emit = defineEmits<{
    (e: 'cancel'): void
    (e: 'confirm', teachers: SubjectTeacher[]): void
}>();

//id de la materia del plan -> docente elegido (sin valor = tutor del ciclo)
const teacherBySubject = reactive<Record<number, number | undefined>>({});

const submit = () => {
    const teachers = props.subjects.flatMap(({ id }) => {
        const teacherId = teacherBySubject[id];
        return teacherId ? [{ studyPlanSubjectId: id, teacherId }] : [];
    });
    emit('confirm', teachers);
}
</script>

<style scoped>
.gen {
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
    min-height: 0;
    font-size: 12px;
}

.gen__head {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--color-fourth);
}

.gen__name {
    margin: 0;
    font-family: var(--font-decoration1);
    font-size: 17px;
    font-weight: 700;
    color: var(--color-text-content);
}

.gen__list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 4px;
    list-style: none;
    overflow-y: auto;
}

.gen__item {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.gen__subject {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.gen__warning {
    margin: 0;
    padding: 10px 12px;
    font-size: 12.5px;
    border-radius: 8px;
    color: var(--color-text-content);
    background: var(--btn-warning-soft);
}

.gen__actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.act-btn:disabled {
    opacity: .5;
    cursor: not-allowed;
}
</style>
