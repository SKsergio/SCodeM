<template>
    <button type="button" class="act-btn act-btn--outline" @click="emits('clean_click')">
        <CleanIcon aria-hidden="true" />
        {{ $t('buttons.clean') }}
    </button>
</template>

<script setup lang="ts">
    import CleanIcon from '~icons/ri/hand-sanitizer-line';
    const emits = defineEmits<{
        (e:'clean_click'):void
    }>()
</script>
