<template>
    <div class="filters" :class="{ 'is-open': show }" :inert="!show" :aria-hidden="!show">
        <div class="filters__clip">
            <div class="filters__panel">
                <slot />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    show: boolean
}>();
</script>

<style scoped>
.filters {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows .24s cubic-bezier(.2, .8, .2, 1);
}

.filters.is-open {
    grid-template-rows: 1fr;
}

.filters__clip {
    min-height: 0;
    overflow: hidden;
}

.filters__panel {
    width: 94%;
    margin: 12px auto 0;
    padding: 16px 20px;
    background: var(--color-third);
    border: 1px solid var(--color-lines);
    border-radius: 12px;

    opacity: 0;
    transform: translateY(-6px);
    transition: opacity .18s ease, transform .24s cubic-bezier(.2, .8, .2, 1);
}

.filters.is-open .filters__panel {
    opacity: 1;
    transform: none;
}

@media (prefers-reduced-motion: reduce) {
    .filters,
    .filters__panel {
        transition: none;
    }
}
</style>
