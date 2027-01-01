<template>
    <!-- La propia vista previa es el botón para subir o cambiar la foto -->
    <div class="photo_input">
        <label class="photo_input__box">
            <input class="photo_input__file" type="file" accept="image/*" :aria-label="actionText"
                @change="handleChange">
            <img v-if="preview" :src="preview" alt="Foto de perfil" class="photo-preview">
            <span class="photo_input__action" :class="{ 'photo_input__action--over': preview }">
                <IconCamera aria-hidden="true" />
                {{ actionText }}
            </span>
        </label>
        <span v-if="hint" class="hint photo_input__hint">{{ hint }}</span>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import IconCamera from '~icons/ri/camera-line';

const props = defineProps<{
    // url o data url de la foto actual ('' = sin foto)
    preview: string,
    hint?: string,
}>();

const emit = defineEmits<{
    (e: 'image', file: File): void
}>();

const actionText = computed(() => props.preview ? 'Cambiar foto' : 'Subir foto');

const handleChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) emit('image', file);
    // permite volver a elegir el mismo archivo después de limpiar
    input.value = '';
};
</script>

<style scoped>
.photo_input {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
}

.photo_input__box {
    position: relative;
    display: grid;
    place-items: center;
    width: 160px;
    height: 160px;
    overflow: hidden;
    border: 2px dashed var(--color-lines);
    border-radius: 10px;
    background: var(--color-menu);
    cursor: pointer;
    transition: border-color .2s ease;
}

.photo_input__box:hover,
.photo_input__box:focus-within {
    border-color: var(--color-eight);
}

.photo_input__box:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-eight) 25%, transparent);
}

.photo_input__file {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
}

.photo_input__action {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text1);
}

.photo_input__action svg {
    width: 26px;
    height: 26px;
}

/* con foto, la acción queda como una franja siempre visible (también en pantallas táctiles) */
.photo_input__action--over {
    position: absolute;
    inset: auto 0 0;
    flex-direction: row;
    justify-content: center;
    padding: 6px;
    font-size: 12px;
    color: #fff;
    background: rgba(0, 0, 0, .6);
}

.photo_input__action--over svg {
    width: 15px;
    height: 15px;
}

.photo_input__hint {
    font-size: 12px;
}
</style>
