<template>
    <div class="search">
        <IconSearch class="search__icon" />
        <input
            v-model="local"
            type="search"
            class="search__input"
            :placeholder="placeholder"
            :aria-label="placeholder"
            @input="schedule"
            @keydown.enter.prevent="flush"
        >
        <button v-if="local" type="button" class="search__clear" aria-label="Limpiar búsqueda" @click="clear">
            <IconClose />
        </button>
    </div>
</template>

<script setup lang="ts">
    import { onBeforeUnmount, ref, watch } from 'vue';
    import IconSearch from '~icons/ri/search-line';
    import IconClose from '~icons/ri/close-line';

    const props = withDefaults(defineProps<{
        modelValue?: string | null
        placeholder?: string
        delay?: number
    }>(), {
        modelValue: '',
        placeholder: 'Buscar…',
        delay: 350
    });

    const emit = defineEmits<{
        (e: 'search_input', value: string): void
        (e: 'update:modelValue', value: string): void
    }>();

    const local = ref(props.modelValue ?? '');
    let lastEmitted = local.value;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // si el padre limpia el valor (botón "Limpiar"), lo reflejamos
    watch(() => props.modelValue, (value) => {
        const v = value ?? '';
        if (v !== local.value) {
            local.value = v;
            lastEmitted = v;
        }
    });

    // espera a que el usuario deje de escribir antes de avisar (evita una petición por tecla)
    const schedule = () => {
        clearTimeout(timer);
        timer = setTimeout(flush, props.delay);
    };

    const flush = () => {
        clearTimeout(timer);
        const value = local.value.trim();
        if (value === lastEmitted) return;
        lastEmitted = value;
        emit('update:modelValue', value);
        emit('search_input', value);
    };

    const clear = () => {
        local.value = '';
        flush();
    };

    onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.search {
    position: relative;
    display: flex;
    align-items: center;
}

.search__icon {
    position: absolute;
    left: 12px;
    width: 16px;
    height: 16px;
    color: var(--color-text1);
    pointer-events: none;
}

.search__input {
    width: 100%;
    height: 40px;
    padding: 0 34px 0 36px;
    font: inherit;
    font-size: .9rem;
    color: var(--color-text-content);
    background: var(--color-primary);
    border: 1px solid var(--color-lines);
    border-radius: 8px;
    outline: none;
    transition: border-color .15s ease, box-shadow .15s ease;
}

.search__input::placeholder {
    color: var(--color-text1);
}

/* quitamos la "x" nativa del input search; usamos la nuestra */
.search__input::-webkit-search-cancel-button {
    appearance: none;
}

.search__input:focus {
    border-color: var(--color-eight);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-eight) 25%, transparent);
}

.search__clear {
    position: absolute;
    right: 6px;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    padding: 0;
    color: var(--color-text1);
    background: transparent;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.search__clear:hover {
    color: var(--color-text-content);
    background: var(--act-ghost-bg-hover);
}

.search__clear svg {
    width: 16px;
    height: 16px;
}
</style>
