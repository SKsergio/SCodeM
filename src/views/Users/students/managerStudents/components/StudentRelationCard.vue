<template>
    <!-- Tarjeta de un estudiante y su relación con el encargado. Se usa para los asignados y los pendientes -->
    <article class="student_card" :class="{ 'student_card--pending': pending }">
        <header class="student_card__head">
            <img v-if="student.routePhoto" :src="prefijo + student.routePhoto" alt="" class="student_card__avatar">
            <span v-else class="student_card__avatar" aria-hidden="true"><UserIcon /></span>

            <div class="student_card__id">
                <h3 class="student_card__name">{{ student.fullName }}</h3>
                <p class="student_card__meta">
                    <span class="code_chip">{{ student.carnet }}</span>
                    <span>{{ student.age }} años</span>
                </p>
            </div>
        </header>

        <div class="student_card__fields">
            <div class="student_card__field">
                <span class="student_card__label">Parentesco</span>
                <Multiselect class="custom-select-modal" v-model="relationType" placeholder="Seleccionar..."
                    :options="parentTypeOptions" :can-clear="false" :can-deselect="false" :append-to-body="true"
                    :aria="{ 'aria-label': `Parentesco con ${student.fullName}` }" />
            </div>

            <label class="switch_field">
                <span class="switch_field__label">Contacto de emergencia</span>
                <input type="checkbox" class="switch" role="switch" v-model="emergencyContact">
            </label>
        </div>

        <footer class="student_card__actions">
            <slot name="actions"></slot>
        </footer>
    </article>
</template>

<script setup lang="ts">
import Multiselect from '@vueform/multiselect';
import '@vueform/multiselect/themes/default.css';
import UserIcon from '~icons/ri/user-3-line';
import { ParentType } from '@/enum/ParentType';

defineProps<{
    student: { fullName: string, carnet: string, age: number, routePhoto: string | null },
    pending?: boolean
}>();

const relationType = defineModel<ParentType | null>('relationType', { required: true });
const emergencyContact = defineModel<boolean>('emergencyContact', { required: true });

const prefijo = import.meta.env.VITE_BASE_URL;

const parentTypeOptions = [
    { value: ParentType.PADRE, label: 'Padre' },
    { value: ParentType.MADRE, label: 'Madre' },
    { value: ParentType.ABUELO, label: 'Abuelo' },
    { value: ParentType.ABUELA, label: 'Abuela' },
    { value: ParentType.TIO, label: 'Tío' },
    { value: ParentType.TIA, label: 'Tía' },
    { value: ParentType.HERMANO, label: 'Hermano' },
    { value: ParentType.HERMANA, label: 'Hermana' },
    { value: ParentType.TUTOR_LEGAL, label: 'Tutor legal' }
];
</script>

<style scoped>
.student_card {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 18px;
    background: var(--color-third);
    border: 1px solid var(--color-lines);
    border-radius: 14px;
    transition: border-color .2s ease, box-shadow .2s ease;
}

.student_card:hover {
    border-color: color-mix(in srgb, var(--color-eight) 45%, var(--color-lines));
    box-shadow: var(--color-shadows);
}

/* pendiente: todavía no está guardado en el backend */
.student_card--pending {
    border-style: dashed;
    border-color: color-mix(in srgb, var(--color-eight) 55%, var(--color-lines));
}

.student_card__head {
    display: flex;
    align-items: center;
    gap: 12px;
}

.student_card__avatar {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    object-fit: cover;
    font-size: 22px;
    color: var(--color-text1);
    background: var(--color-sixth);
}

.student_card__id {
    min-width: 0;
}

.student_card__name {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    overflow-wrap: anywhere;
    color: var(--color-text-content);
}

.student_card__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    margin: 0;
    font-size: 13px;
    color: var(--color-text1);
}

.student_card__fields {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.student_card__field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

/* el valor elegido hereda el color del contenedor: sin esto no se lee en el tema oscuro */
.student_card__field .custom-select-modal {
    color: var(--color-text-content);
}

.student_card__label {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.student_card__actions {
    display: flex;
    gap: 8px;
    margin-top: auto;
}

@media (prefers-reduced-motion: reduce) {
    .student_card {
        transition: none;
    }
}
</style>
