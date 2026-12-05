<template>
    <button type="button" class="act-btn act-btn--outline" @click="emits('update_click')">
        <EditIcon aria-hidden="true" />
        {{ $t('buttons.update') }}
    </button>
</template>

<script setup lang="ts">
    import EditIcon from '~icons/ri/edit-line'
    
    const emits = defineEmits<{
        (e:'update_click'):void
    }>()
</script>
