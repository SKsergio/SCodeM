<template>
    <button type="button" class="act-btn act-btn--main" @click="emits('save_click')">
        <SaveIcon aria-hidden="true" />
        {{ $t('buttons.save') }}
    </button>
</template>

<script setup lang="ts">
    import SaveIcon from '~icons/ri/save-line';
    const emits = defineEmits<{
        (e:'save_click'):void
    }>()
</script>
