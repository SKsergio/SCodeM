<template>
    <!-- Datos comunes de docente, encargado y estudiante. Edita directamente el objeto del formulario padre -->
    <section class="box_panel panel_col">
        <h3 class="section-title section-title--divided">Datos personales</h3>

        <div class="row_2">
            <div class="input__ct">
                <label for="first_name">Primer nombre</label>
                <input class="input_st" type="text" id="first_name" placeholder="María"
                    v-model="person.firstName">
            </div>

            <div class="input__ct">
                <label for="second_name">Segundo nombre</label>
                <input class="input_st" type="text" id="second_name" placeholder="Carmen"
                    v-model="person.secondName">
            </div>

            <div class="input__ct">
                <label for="first_last_name">Primer apellido</label>
                <input class="input_st" type="text" id="first_last_name" placeholder="Ávalos"
                    v-model="person.firstLastName">
            </div>

            <div class="input__ct">
                <label for="second_last_name">Segundo apellido</label>
                <input class="input_st" type="text" id="second_last_name" placeholder="Henríquez"
                    v-model="person.secondLastName">
            </div>

            <div class="input__ct">
                <label for="birthdate">Fecha de nacimiento</label>
                <VueDatePicker v-model="person.birthDate" uid="birthdate" locale="es"
                    format="yyyy-MM-dd" model-type="yyyy-MM-dd" :teleport="true" class="picker"
                    :enable-time-picker="false" auto-apply placeholder="aaaa-mm-dd" />
            </div>

            <!-- campos propios del perfil: carnet, DUI, especialidad -->
            <slot />

            <div class="input__ct gender_field" role="radiogroup" aria-labelledby="gender-label">
                <label id="gender-label">Género</label>
                <div class="gender_options">
                    <label class="gender_options__item">
                        <input type="radio" value="M" v-model="person.gender" name="gender">
                        Masculino
                    </label>
                    <label class="gender_options__item">
                        <input type="radio" value="F" v-model="person.gender" name="gender">
                        Femenino
                    </label>
                </div>
            </div>
        </div>
    </section>

    <section class="box_panel panel_col">
        <h3 class="section-title section-title--divided">Contacto</h3>

        <div class="row_2">
            <div class="input__ct">
                <label for="phone">Teléfono</label>
                <input class="input_st" type="text" id="phone" v-model="person.phoneNumber">
            </div>

            <div class="input__ct">
                <label for="email">Correo</label>
                <input class="input_st" type="email" placeholder="correo@dominio.com" id="email"
                    v-model="person.email">
            </div>
        </div>

        <div class="input__ct">
            <label for="direction">Dirección</label>
            <textarea id="direction" v-model="person.address" class="text_area_st"
                placeholder="Cantón, calle, número de casa"></textarea>
        </div>
    </section>
</template>

<script setup lang="ts">
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { type PersonFormData } from '@/interfaces/InstitutionalPerson';

defineProps<{
    person: PersonFormData
}>();
</script>

<style scoped>
/* si el perfil deja una celda libre en la fila, el género la ocupa; si no, usa la fila completa */
.gender_field:nth-child(odd) {
    grid-column: 1 / -1;
}

.gender_options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.gender_options__item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    border: 1px solid var(--color-seccundary);
    border-radius: 6px;
    background: var(--color-menu);
    cursor: pointer;
}

.gender_options__item input {
    flex-shrink: 0;
    margin: 0;
    accent-color: var(--color-eight);
}

.gender_options__item:has(input:checked) {
    border-color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 10%, transparent);
}
</style>
