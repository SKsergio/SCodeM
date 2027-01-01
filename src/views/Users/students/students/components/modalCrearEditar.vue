<template>
    <BaseModalComponent v-model="show" :title="$t(props.studentData ? 'modals.student.edit' : 'modals.student.create')"
        :custom-class="'modal-width-pt theme-modal-manager'">
        <CloseIcon class="icon_close" @click="closeModal" />

        <div class="form_container form_container--stack">

            <div class="form_wrapper">
                <!-- solo en el alta: si la persona ya existe en el colegio se le agrega el perfil -->
                <PersonLookupComponent v-if="!props.studentData" ref="lookupRef" profile="student"
                    :selected="selectedPerson" @select="applyPerson" @clear="clean_form"
                    @not-found="handleNotFound" />

                <PersonFormFields :person="newStudent">
                    <div class="input__ct">
                        <label for="carnet">Carnet</label>
                        <input class="input_st" type="text" placeholder="2025001" id="carnet"
                            v-model="newStudent.carnet">
                    </div>
                </PersonFormFields>
            </div>

            <PersonPreview :person="newStudent" :photo="photoPreview" :photo-hint="photoHint"
                :extra="[{ label: 'Carnet', value: newStudent.carnet }]"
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
import BaseModalComponent from '@/components/modals/BaseModalComponent.vue';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import BtnCancelComponent from '@/components/buttons/BtnCancelComponent.vue';
import BtnSaveComponent from '@/components/buttons/BtnSaveComponent.vue';
import BtnCleanComponent from '@/components/buttons/BtnCleanComponent.vue';
import type { useStudents } from '@/composables/useStudent';
import Swal from 'sweetalert2';
import { type StudentEditResponse, type StudentRequest } from '@/interfaces/students/studentInterface';
import { ShowUpdateAlert } from '@/components/alerts/UpdateAlert';

const {
    createRecord,
    updateRecord
} = inject("studentContext") as ReturnType<typeof useStudents>


//PROPS Y EMMITS
const props = defineProps<{
    modelValue: boolean,
    studentData?: StudentEditResponse | null;
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'emitido', value: boolean): void
}>()


const getInitialStudent = (): StudentRequest => ({
    firstName: '',
    secondName: '',
    firstLastName: '',
    carnet: '',
    secondLastName: '',
    address: '',
    birthDate: "",
    phoneNumber: '',
    email: '',
    gender: null as unknown as Gender,
    photo: null,
})

const newStudent = ref<StudentRequest>(getInitialStudent());


const {
    selectedPerson,
    photoPreview,
    photoHint,
    setSavedPhoto,
    applyPerson,
    handleNotFound,
    handleImage,
    resetPerson
} = usePersonForm(newStudent, () => !!props.studentData)
const lookupRef = ref<InstanceType<typeof PersonLookupComponent> | null>(null);

const clean_form = () => {
    newStudent.value = getInitialStudent();
    resetPerson()
    lookupRef.value?.resetLookup()
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            if (isOpen && props.studentData) {

                const { id, routePhoto, ...cleanData } = props.studentData;

                newStudent.value = {
                    ...cleanData,
                    photo: null
                } as unknown as StudentRequest;

                setSavedPhoto(props.studentData.routePhoto);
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
        if (props.studentData?.id) {
            await updateRecord(props.studentData.id, newStudent.value)
        } else {
            await createRecord(newStudent.value)
            Swal.fire("Creando...");
        }
    } catch (error) {
        console.log("ocurrio un error: " + error);
        throw error;
    }
}

const sendData = async () => {
    // const ok = await ShowCreateAlert(saveData)
    const ok = props.studentData
        ? await ShowUpdateAlert(props.studentData.firstName, saveData)
        : await ShowCreateAlert(saveData)

    if (ok) {
        closeModal()
        emit('emitido', true)
    }
}
</script>
