<template>
    <BaseModalComponent v-model="show" :title="$t(props.managerData ? 'modals.manager.edit' : 'modals.manager.create')"
        :custom-class="'modal-width-pt theme-modal-manager'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container form_container--stack">

            <div class="form_wrapper">
                <!-- solo en el alta: si la persona ya existe en el colegio se le agrega el perfil -->
                <PersonLookupComponent v-if="!props.managerData" ref="lookupRef" profile="manager"
                    :selected="selectedPerson" @select="applyPerson" @clear="clean_form"
                    @not-found="handleNotFound" />

                <PersonFormFields :person="newManager">
                    <DuiComponent id="dui" v-model="newManager.dui" />
                </PersonFormFields>
            </div>

            <PersonPreview :person="newManager" :photo="photoPreview" :photo-hint="photoHint"
                :extra="[{ label: 'DUI', value: newManager.dui }]"
                @image="handleImage" />
        </div>

        <section class="btn_section">
            <BtnSaveComponent @save_click="sendData"></BtnSaveComponent>
            <BtnCleanComponent @clean_click="clean_form"></BtnCleanComponent>
            <BtnCancelComponent @cancel_click="closeModal"></BtnCancelComponent>
        </section>
    </BaseModalComponent>
</template>

<script setup lang="ts">
    import { computed, ref, inject, watch } from 'vue';
    import PersonLookupComponent from '@/components/inputs/PersonLookupComponent.vue';
    import PersonFormFields from '@/components/people/PersonFormFields.vue';
    import PersonPreview from '@/components/people/PersonPreview.vue';
    import { usePersonForm } from '@/composables/usePersonForm';
    import { Gender } from '@/enum/GenderEnum';
    import CloseIcon from '~icons/ri/close-large-line'
    import { type ManagerEditResponse, type ManagerRequest } from '@/interfaces/managers/ManagerInterface';
    import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
    import { ShowCreateAlert } from '@/components/alerts/createAlert';
    import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
    import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
    import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
    import type { useManagers } from '@/composables/useManagers';
    import Swal from 'sweetalert2';
    import DuiComponent from '@/components/inputs/DuiComponent.vue';

    const {
        createRecord,
        updateRecord
    } = inject("managerContext") as ReturnType<typeof useManagers>


    //PROPS Y EMMITS
    const props = defineProps<{
        modelValue: boolean,
        managerData?: ManagerEditResponse | null;
    }>()

    const emit = defineEmits<{
        (e: 'update:modelValue', value: boolean): void
        (e: 'emitido', value: boolean): void
    }>()


    const getInitialManager = (): ManagerRequest => ({
        firstName: '',
        secondName: '',
        firstLastName: '',
        secondLastName: '',
        address: '',
        birthDate: "",
        phoneNumber: '',
        email: '',
        gender: null as unknown as Gender,
        photo: null,
        dui: '',
    })

    const newManager = ref<ManagerRequest>(getInitialManager());


    const {
        selectedPerson,
        photoPreview,
        photoHint,
        setSavedPhoto,
        applyPerson,
        handleNotFound,
        handleImage,
        resetPerson
    } = usePersonForm(newManager, () => !!props.managerData)
    const lookupRef = ref<InstanceType<typeof PersonLookupComponent> | null>(null);

    const clean_form = () => {
        newManager.value = getInitialManager();
        resetPerson()
        lookupRef.value?.resetLookup()
    }

    watch(
        () => props.modelValue,
        (isOpen) => {
            if (isOpen) {
                if (isOpen && props.managerData) {

                    const { id, routePhoto, ...cleanData } = props.managerData;

                    newManager.value = {
                        ...cleanData,
                        photo: null
                    } as unknown as ManagerRequest;

                    setSavedPhoto(props.managerData.routePhoto);
                } else {
                    clean_form();
                }
            } else {
                clean_form()
            }
        }
    )

    const show = computed({
        get: () => props.modelValue,
        set: v => emit('update:modelValue', v)
    })

    const closeModal = () => {
        show.value = false
    }

    const saveData = async () => {
        try {
            if (props.managerData?.id) {
                await updateRecord(props.managerData.id, newManager.value)
            } else {
                await createRecord(newManager.value)
                Swal.fire("Creando...");
            }
        } catch (error) {
            console.log("ocurrio un error: " + error);
            throw error;
        }
    }

    const sendData = async () => {
        const ok = await ShowCreateAlert(saveData)

        if (ok) {
            closeModal()
            emit('emitido', true)
        }
    }

</script>
