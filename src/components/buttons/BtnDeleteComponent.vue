<template>
    <button type="button" class="act-btn act-btn--danger" @click="emits('delete_click')">
        <DeleteIcon aria-hidden="true" />
        {{ $t('buttons.delete') }}
    </button>
</template>

<script setup lang="ts">
    import DeleteIcon from '~icons/ri/delete-bin-line'

    const emits = defineEmits<{
        (e:'delete_click'):void
    }>()  
</script>
