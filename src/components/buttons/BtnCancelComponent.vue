<template>
    <button type="button" class="act-btn act-btn--ghost" @click="mostrarAlerta()">
        <CancelIcon aria-hidden="true" />
        {{ $t('buttons.cancel') }}
    </button>
</template>

<script setup lang="ts">
    import Swal from 'sweetalert2'
    import CancelIcon from '~icons/ri/close-large-line';

    const emits = defineEmits<{
        (e:'cancel_click'):void
    }>()

    const mostrarAlerta = () => {
        Swal.fire({
            title: '¿Estás seguro de cancelar esta accion?',
            text: 'No se guardaran los datos',
            icon: 'info',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'quedarse',
            customClass:{
                popup:'cont_pop',
                title:'title_alert',
                icon:'icon_alert'
            }
        }).then((result) => {
            if (result.isConfirmed) {
               emits('cancel_click')
            }
        })
    }
</script>
