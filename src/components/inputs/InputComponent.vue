<template>
    <div class="field" :class="{ 'is-readonly': editable }">
        <label class="field__label" :for="inputId">{{ $te(labelKey) ? $t(labelKey) : String(field) }}</label>
        <input
            :id="inputId"
            class="field__input"
            type="text"
            :readonly="editable"
            :tabindex="editable ? -1 : undefined"
            :value="modelValue ?? ''"
            :placeholder="editable ? '—' : ''"
            @input="onInput"
        >
        <span class="field__underline"></span>
    </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'

/*
    editable = true  -> modo lectura (se muestra como texto)
    editable = false -> modo edición (se muestra como campo)
    (se mantiene el nombre original de la prop para no romper a quien la usa)
*/
const props = defineProps<{
    field: string | number | symbol,
    editable?: boolean,
    modelValue: any
}>()
const emit = defineEmits(['update:modelValue'])

const inputId = useId()

// "name" -> "Nombre" si existe la traducción en fields.*, si no se muestra la clave tal cual.
// Se usa $t/$te en el template (no useI18n) porque el i18n del proyecto está en modo legacy.
const labelKey = computed(() => `fields.${String(props.field)}`)

function onInput(event: Event) {
    emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<style scoped>
.field {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    min-width: 0;
    text-align: left;
}

.field__label {
    font-family: var(--font-v1), system-ui, sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: var(--color-text1);
    transition: color .25s ease;
}

.field__input {
    width: 100%;
    padding: 6px 0;
    font-family: var(--font-v1), system-ui, sans-serif;
    font-size: .95rem;
    color: var(--color-text-content);
    background: transparent;
    border: none;
    border-bottom: 1px solid var(--color-lines);
    border-radius: 0;
    outline: none;
    text-overflow: ellipsis;
    transition: border-color .25s ease, padding .25s ease;
}

/* línea de acento que crece desde el centro al enfocar */
.field__underline {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--color-eight);
    transform: scaleX(0);
    transition: transform .3s ease;
}

.field:not(.is-readonly):focus-within .field__underline {
    transform: scaleX(1);
}

.field:not(.is-readonly):focus-within .field__label {
    color: var(--color-eight);
}

/* modo lectura: se ve como texto, sin línea */
.field.is-readonly .field__input {
    padding: 2px 0;
    border-bottom-color: transparent;
    cursor: default;
}

.field.is-readonly .field__input::placeholder {
    color: var(--color-text1);
}
</style>
