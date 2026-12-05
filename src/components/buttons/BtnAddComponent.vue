<template>
    <button type="button" class="act-btn act-btn--inverse" @click="emits('openModalClick')">
        <AddIcon aria-hidden="true" />
        {{ $t('buttons.add') }}
    </button>
</template>

<script setup lang="ts">
    import AddIcon from '~icons/ri/function-add-line'

    const emits = defineEmits<{
        (e:'openModalClick'):void
    }>()

</script>
