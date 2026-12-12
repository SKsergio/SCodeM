<template>
    <div v-if="active" class="loading-bar" role="progressbar" aria-label="Cargando">
        <span class="loading-bar__track"></span>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    active: boolean
}>();
</script>

<style scoped>
.loading-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 2;
    height: 3px;
    overflow: hidden;
    border-radius: 12px 12px 0 0;
    background: color-mix(in srgb, var(--color-accent) 18%, transparent);
    opacity: 0;
    animation: loading-bar-in .2s ease .15s forwards;
}

.loading-bar__track {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 40%;
    background: var(--color-accent);
    border-radius: 3px;
    animation: loading-bar-slide 1.1s cubic-bezier(.4, 0, .2, 1) infinite;
}

@keyframes loading-bar-in {
    to { opacity: 1; }
}

@keyframes loading-bar-slide {
    from { transform: translateX(-100%); }
    to   { transform: translateX(250%); }
}

@media (prefers-reduced-motion: reduce) {
    .loading-bar__track {
        width: 100%;
        animation: none;
        opacity: .6;
    }
}
</style>
