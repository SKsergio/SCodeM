<template>
    <div class="header__general">
        <h1>{{ title }}</h1>
        <h1>{{ context }}</h1>
    </div>
</template>

<script setup lang="ts" generic="T">
//PROPS
const props = defineProps<{
    context?: string,
    title: string
}>()

</script>

<style scoped>
@import url('../../css/variables.css');

/*importamos las variables*/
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
        font-size: 2.6rem;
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