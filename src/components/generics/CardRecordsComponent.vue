<template>
    <article class="record-card" :class="{ 'is-editing': !flag }">
        <header class="record-card__header">
            <span class="record-card__id">#{{ records.id }}</span>

            <span v-if="!flag" class="record-card__badge">
                <span class="record-card__dot"></span>
                {{ $t('cards.editing') }}
            </span>

            <div v-else class="record-card__tools">
                <slot name="actions" :record="records" />
                <button type="button" class="btn btn-sm btn-icon btn-soft-primary"
                    v-tooltip="$t('buttons.update')" :aria-label="$t('buttons.update')" @click="onUpdateClick">
                    <EditIcon />
                </button>
                <button type="button" class="btn btn-sm btn-icon btn-soft-danger"
                    v-tooltip="$t('buttons.delete')" :aria-label="$t('buttons.delete')" @click="onDeleteClick">
                    <DeleteIcon />
                </button>
            </div>
        </header>

        <div ref="bodyRef" class="record-card__body">
            <InputComponent v-for="field in fields" :key="String(field)" :editable="flag" :field="field"
                v-model="editableRecord[field as string]" />
        </div>

        <footer class="record-card__footer">
            <span class="record-card__date">
                <CalendarIcon aria-hidden="true" />
                {{ $t('cards.createdAt', { date: fechaCraacion }) }}
            </span>
        </footer>

        <Transition name="card-actions">
            <section v-if="!flag" class="record-card__actions">
                <BtnCancelComponent @cancel_click="(onCancelClick)"></BtnCancelComponent>
                <BtnSaveComponent @save_click="(onSaveClick)"></BtnSaveComponent>
            </section>
        </Transition>
    </article>
</template>

<script setup lang="ts" generic="T extends AbstractCatalog">
    import { ShowUpdateAlert } from '../alerts/UpdateAlert';
    import { InfoMessageAlert } from '../alerts/InfoAlert';
    import { ShowDeleteAlert } from '../alerts/DeleteAlert';
    import { ref, type Ref, computed, reactive, nextTick, watch } from 'vue';
    import { useCatalogueStore } from '@/store/CatalogueStore';
    import { type AbstractCatalog } from '@/interfaces/Catalogues/CataloguesInterface';
    import BtnCancelComponent from '../buttons/BtnCancelComponent.vue';
    import BtnSaveComponent from '../buttons/BtnSaveComponent.vue';
    import InputComponent from '../inputs/InputComponent.vue';
    import { formatDate } from '@/utils/FormatDates';
    import EditIcon from '~icons/ri/pencil-line';
    import DeleteIcon from '~icons/ri/delete-bin-line';
    import CalendarIcon from '~icons/ri/calendar-line';

    let flag : Ref<boolean> = ref(true)
    const bodyRef = ref<HTMLElement | null>(null)

    //define props
    const props = defineProps<{
        records: T,
        store_id: string,
        endpoint: string
    }>()

    defineSlots<{
        actions?: (scope: { record: T }) => any
    }>()

    const fechaCraacion = computed(() => formatDate(props.records.createdAt))


    const store = useCatalogueStore<T>(props.store_id, props.endpoint)()

    // Estado local para el registro editable
    const localRecord = reactive({ ...props.records }) as T
    // misma referencia reactiva, vista como diccionario para el v-model dinámico de los campos
    const editableRecord = localRecord as unknown as Record<string, unknown>
    const fields = computed(() => store.editableFields)
    let originalRecord = {} as T;//copiando del registro en caso que se cancele la accion

    // cuando la lista se recarga llega un objeto nuevo en props.records: lo copiamos al estado local.
    // Si la card está en edición no lo pisamos, para no perder lo que el usuario está escribiendo.
    watch(() => props.records, (nuevo) => {
        if (!flag.value) return
        Object.assign(localRecord, nuevo)
    })

    //delete event(manda emit)
    const onDeleteClick =()=>{
        //llamamos al store para eliminarlo
        ShowDeleteAlert(()=>store.DeleteRecord(props.records.id, props.endpoint))
    }

    //update event(ejecuta la funcion aca)
    const onUpdateClick = async ()=>{
        flag.value = false
        //creamos la copia del registro original
        originalRecord = {...localRecord}
        // llevamos el foco al primer campo para empezar a escribir directo
        await nextTick()
        bodyRef.value?.querySelector('input')?.focus()
    }

    //cancel event(ejecuta la funcion aca)
    const onCancelClick = ()=>{
        Object.assign(localRecord, originalRecord)//sirve para restaurar los valores de un componente
        flag.value = true;
    }

    //save event(ejeuta la funcion aca)
    const onSaveClick = async() =>{
        //HACEMSO LA VALIDACION Y ES NECESARIO PASARLO A JSON  PARA QUE VALIDE BIEN
        if (JSON.stringify(localRecord) == JSON.stringify(originalRecord)) {
            InfoMessageAlert('Los datos son excatamente iguales', 'no se puede actualizar el registro')
            return 0
        }else{
            const confirmed = await ShowUpdateAlert(originalRecord.code , ()=>SaveRecord())
            if (confirmed){
                flag.value = confirmed
            }
        }
    }

    //save function
    const SaveRecord = async() =>{
        let UpdateRecord
        try {
            UpdateRecord = await store.updateRecord(originalRecord.id, localRecord ,props.endpoint)
            Object.assign(localRecord, UpdateRecord)
        } catch (error:any) {
            console.log('el erro e:', error);
            throw error
        }
    }
</script>

<style scoped>
.record-card {
    display: flex;
    flex-direction: column;
    height: 100%;
    font-family: var(--font-v1), system-ui, sans-serif;
    color: var(--color-text-content);
    background: var(--color-third);
    border: 1px solid var(--color-lines);
    border-radius: 12px;
    transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}

.record-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--color-shadows);
    border-color: var(--color-seccundary);
}

/* modo edición: borde de acento y un halo suave; se queda quieta (sin levantar) */
.record-card.is-editing {
    transform: none;
    border-color: var(--color-eight);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-eight) 18%, transparent), var(--color-shadows);
}

/* cabecera */
.record-card__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
    padding: 12px 14px 0 18px;
}

.record-card__id {
    font-family: var(--font-decoration2), system-ui, sans-serif;
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text1);
    font-variant-numeric: tabular-nums;
    padding: 2px 8px;
    background: var(--color-sixth);
    border-radius: 999px;
}

.record-card__tools {
    display: flex;
    gap: 6px;
    opacity: .7;
    transition: opacity .2s ease;
}

.record-card:hover .record-card__tools,
.record-card__tools:focus-within {
    opacity: 1;
}

.record-card__badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 12%, transparent);
    border-radius: 999px;
}

.record-card__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    animation: card-dot-pulse 1.6s ease-in-out infinite;
}

@keyframes card-dot-pulse {
    50% { opacity: .35; }
}

/* campos */
.record-card__body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
    padding: 14px 18px 16px;
}

/* el primer campo (normalmente el nombre) funciona como título de la card */
.record-card__body > :first-child :deep(.field__input) {
    font-size: 1.05rem;
    font-weight: 600;
}

/* pie */
.record-card__footer {
    padding: 10px 18px;
    border-top: 1px solid var(--color-lines);
}

.record-card__date {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--color-text1);
}

.record-card__date svg {
    width: 14px;
    height: 14px;
}

/* acciones de edición */
.record-card__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 0 14px 14px;
}

.record-card__actions :deep(.act-btn) {
    height: 34px;
    padding: 0 14px;
    font-size: 13px;
}

.card-actions-enter-active,
.card-actions-leave-active {
    transition: opacity .2s ease, transform .2s ease;
}

.card-actions-enter-from,
.card-actions-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
    .record-card,
    .record-card__dot,
    .card-actions-enter-active,
    .card-actions-leave-active {
        transition: none;
        animation: none;
    }

    .record-card:hover {
        transform: none;
    }
}
</style>
