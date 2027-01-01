<template>
    <section class="previsualizar box_panel">
        <div class="expediente-header">
            <h2>EXPEDIENTE</h2>
        </div>

        <PhotoInputComponent :preview="photo" :hint="photoHint" @image="file => emit('image', file)" />

        <div class="expediente-content">
            <div class="field">
                <label>Nombre completo</label>
                <p>{{ fullName || EMPTY }}</p>
            </div>

            <div class="divider"></div>

            <div class="field-row">
                <div class="field">
                    <label>Edad</label>
                    <p>{{ age === null ? EMPTY : `${age} años` }}</p>
                </div>
                <div class="field">
                    <label>Fecha de nacimiento</label>
                    <p>{{ person.birthDate || EMPTY }}</p>
                </div>
                <div v-for="item in extra" :key="item.label" class="field">
                    <label>{{ item.label }}</label>
                    <p>{{ item.value || EMPTY }}</p>
                </div>
            </div>

            <div class="divider"></div>

            <div class="field-group">
                <div class="field">
                    <label>Teléfono</label>
                    <p>{{ person.phoneNumber || EMPTY }}</p>
                </div>
                <div class="field">
                    <label>Correo</label>
                    <p>{{ person.email || EMPTY }}</p>
                </div>
                <div class="field">
                    <label>Dirección</label>
                    <p>{{ person.address || EMPTY }}</p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import PhotoInputComponent from '@/components/inputs/PhotoInputComponent.vue';
import { type PersonFormData } from '@/interfaces/InstitutionalPerson';
import { toLocalDate } from '@/utils/dateRange';

const props = defineProps<{
    person: PersonFormData,
    photo: string,
    photoHint?: string,
    // datos propios del perfil: carnet, DUI, especialidad
    extra?: { label: string, value: string }[],
}>();

const emit = defineEmits<{
    (e: 'image', file: File): void
}>();

const EMPTY = '---';

const fullName = computed(() => {
    const { firstName, secondName, firstLastName, secondLastName } = props.person;
    return [firstName, secondName, firstLastName, secondLastName].filter(Boolean).join(' ');
});

const age = computed(() => {
    const birthDate = toLocalDate(props.person.birthDate);
    if (!birthDate) return null;
    const today = new Date();
    const hadBirthday = today.getMonth() > birthDate.getMonth()
        || (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
    return today.getFullYear() - birthDate.getFullYear() - (hadBirthday ? 0 : 1);
});
</script>
