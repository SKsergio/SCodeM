<template>
    <BaseModalComponent v-model="show" :title="$t(props.teacherData ? 'modals.teacher.edit' : 'modals.teacher.create')"
        :custom-class="'modal-width-pt theme-modal-manager'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container form_container--stack">

            <div class="form_wrapper">
                <!-- solo en el alta: si la persona ya existe en el colegio se le agrega el perfil -->
                <PersonLookupComponent v-if="!props.teacherData" ref="lookupRef" profile="teacher"
                    :selected="selectedPerson" @select="applyPerson" @clear="clean_form"
                    @not-found="handleNotFound" />

                <PersonFormFields :person="newTeacher">
                    <DuiComponent id="dui" v-model="newTeacher.dui" />

                    <div class="input__ct">
                        <label for="speciality">Especialidad</label>
                        <input class="input_st" type="text" id="speciality" v-model="newTeacher.speciality">
                    </div>
                </PersonFormFields>
            </div>

            <PersonPreview :person="newTeacher" :photo="photoPreview" :photo-hint="photoHint"
                :extra="[{ label: 'DUI', value: newTeacher.dui }, { label: 'Especialidad', value: newTeacher.speciality }]"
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
    import { type TeacherEditResponse, type TeacherRequest } from '@/interfaces/Teacher/TeacherInterface';
    import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
    import { ShowCreateAlert } from '@/components/alerts/createAlert';
    import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
    import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
    import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
    import type { useTeachers } from '@/composables/useTeachers';
    import Swal from 'sweetalert2';
    import DuiComponent from '@/components/inputs/DuiComponent.vue';

    const {
        createRecord,
        updateRecord
    } = inject("teacherContext") as ReturnType<typeof useTeachers>


    //PROPS Y EMMITS
    const props = defineProps<{
        modelValue: boolean,
        teacherData?: TeacherEditResponse | null;
    }>()

    const emit = defineEmits<{
        (e: 'update:modelValue', value: boolean): void
        (e: 'emitido', value: boolean): void
    }>()


    const getInitialTeacher = (): TeacherRequest => ({
        firstName: '',
        secondName: '',
        firstLastName: '',
        secondLastName: '',
        address: '',
        birthDate: "",
        phoneNumber: '',
        email: '',
        gender: null as unknown as Gender,
        speciality: '',
        photo: null,
        dui: '',
    })

    const newTeacher = ref<TeacherRequest>(getInitialTeacher());


    const {
        selectedPerson,
        photoPreview,
        photoHint,
        setSavedPhoto,
        applyPerson,
        handleNotFound,
        handleImage,
        resetPerson
    } = usePersonForm(newTeacher, () => !!props.teacherData)
    const lookupRef = ref<InstanceType<typeof PersonLookupComponent> | null>(null);

    const clean_form = () => {
        newTeacher.value = getInitialTeacher();
        resetPerson()
        lookupRef.value?.resetLookup()
    }

    watch(
        () => props.modelValue,
        (isOpen) => {
            if (isOpen) {
                if (isOpen && props.teacherData) {

                    const { id, routePhoto, ...cleanData } = props.teacherData;

                    newTeacher.value = {
                        ...cleanData,
                        photo: null
                    } as unknown as TeacherRequest;

                    setSavedPhoto(props.teacherData.routePhoto);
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
            if (props.teacherData?.id) {
                await updateRecord(props.teacherData.id, newTeacher.value)
            } else {
                await createRecord(newTeacher.value)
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
