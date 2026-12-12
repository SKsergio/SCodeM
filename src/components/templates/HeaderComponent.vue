<template>
    <div class="header__general">

        <h1>{{ title }}</h1>

        <BtnAddComponent
            v-if="showAdd"
            @open-modal-click="clickModalOpen"
        />

    </div>
</template>

<script setup lang="ts" generic="T">

import BtnAddComponent from '../buttons/BtnAddComponent.vue'

// PROPS
defineProps<{
    store_id?: string,
    endpoint?: string,
    title: string,
    showAdd?: boolean
}>()

// EMITS
const emits = defineEmits<{
    (e: 'open-modal'): void
}>()

// abrir modal
const clickModalOpen = () => {
    emits('open-modal')
}

</script>

<style scoped>
@import url('../../css/variables.css');

.header__general {
    background-color: var(--color-fifth);
    width: 100%;
    height: 145px;

    display: flex;
    flex-direction: row;

    border-radius: 0 0 10px 10px;

    align-items: center;
    justify-content: space-between;

    padding-right: 40px;

    flex-wrap: wrap;

    border-bottom: 2px solid var(--color-lines);

    >h1 {
        font-family: var(--font-decoration1);
        font-weight: 500;
        letter-spacing: -0.02em;
        font-size: 2.9rem;
        font-style: normal;
        color: var(--color-on-brand);
        margin-left: 40px;
    }
}

.datepicker-sm {
    width: 210px;
    font-size: 1.9rem;
    padding: 4px 8px;
}
</style>