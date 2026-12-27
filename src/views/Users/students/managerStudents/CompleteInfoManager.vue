<template>
    <div class="conatiner__data_load">
        <div class="loadeer_container" v-if="loading">
            <Load2Component></Load2Component>
        </div>

        <HeaderDetailComponent title="Encargado y estudiantes"></HeaderDetailComponent>

        <div class="manager_page">
            <button type="button" class="act-btn act-btn--ghost manager_page__back" @click="returnPage()">
                <BackIcon aria-hidden="true" /> Regresar
            </button>

            <div class="manager_page__grid">
                <aside class="profile" aria-label="Datos del encargado">
                    <div class="profile__top">
                        <img v-if="photoPreview" :src="photoPreview" alt="" class="profile__photo">
                        <span v-else class="profile__photo" aria-hidden="true"><UserIcon /></span>
                        <div class="profile__id">
                            <h2 class="profile__name">{{ detailManager.fullName || '---' }}</h2>
                            <p class="profile__since">
                                Registrado el {{ detailManager.createdAt ? formatDate(detailManager.createdAt) : '---' }}
                            </p>
                        </div>
                    </div>

                    <ul class="profile__contact">
                        <li>
                            <PhoneIcon role="img" aria-label="Teléfono" />
                            <span>{{ detailManager.phoneNumber || '---' }}</span>
                        </li>
                        <li>
                            <MailIcon role="img" aria-label="Email" />
                            <span>{{ detailManager.email || '---' }}</span>
                        </li>
                        <li>
                            <MapIcon role="img" aria-label="Dirección" />
                            <span>{{ detailManager.address || '---' }}</span>
                        </li>
                    </ul>

                    <dl class="profile__data">
                        <div>
                            <dt>DUI</dt>
                            <dd>{{ detailManager.dui || '---' }}</dd>
                        </div>
                        <div>
                            <dt>Género</dt>
                            <dd>{{ genderLabel }}</dd>
                        </div>
                        <div>
                            <dt>Edad</dt>
                            <dd>{{ detailManager.age }} años</dd>
                        </div>
                        <div>
                            <dt>Nacimiento</dt>
                            <dd>{{ detailManager.birthDate ? formatDate(detailManager.birthDate) : '---' }}</dd>
                        </div>
                    </dl>
                </aside>

                <!-- manejo de los estudiantes asociados -->
                <slideManagerStudents
                    :pending-students="pendingStudents"
                    :fetch-students="fetchStudentsForSelect"
                    @toggle-relation="handleToggleRelation"
                    @delete="handleDelete"
                    @add-student="handleAddStudent"
                    @remove-student="handleRemoveStudent"
                    @save-student="handleSaveStudent"
                ></slideManagerStudents>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, provide, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useRouter } from 'vue-router';
import HeaderDetailComponent from '@/components/templates/HeaderDetailComponent.vue';
import Load2Component from '@/components/loaders/Load2Component.vue';
import { useManagers } from '@/composables/useManagers.js';
import { useManagerStudents } from '@/composables/useManagerStudents.js';
import { type ManagerFullResponse } from '@/interfaces/managers/ManagerInterface.js';
import { type AssignedStudentResponse } from '@/interfaces/managers/ManagerInterface.js';
import slideManagerStudents from './components/slideManagerStudents.vue';
import { useStudents } from '@/composables/useStudent';


// IMPORTAMOS EL SERVICIO DE ESTUDIANTES AQUÍ EN EL PADRE
import { ShowDeleteAlert } from '@/components/alerts/DeleteAlert';
import { ShowCreateAlert } from '@/components/alerts/createAlert';
import { Gender } from '@/enum/GenderEnum';
import { type managerStudentResponseDTO } from '@/interfaces/ManagerStudents/ManagerStudentsInterface.js';
import { formatDate } from '@/utils/FormatDates';
import { ParentType } from '@/enum/ParentType';
import { type PendingManagerStudentRow } from '@/interfaces/ManagerStudents/ManagerStudentsInterface';
import { type StudentSimpleResponse } from '@/interfaces/students/studentInterface';
import BackIcon from '~icons/ri/arrow-left-line';
import UserIcon from '~icons/ri/user-3-line';
import PhoneIcon from '~icons/ri/phone-line';
import MailIcon from '~icons/ri/mail-line';
import MapIcon from '~icons/ri/map-pin-line';
import { InfoMessageAlert } from '@/components/alerts/InfoAlert.ts';

const router = useRouter();
const route = useRoute();
const currentManagerId = ref<number | null>();
const idFormUrl = route.query.managerId;

const getFullManagerData = (): ManagerFullResponse => ({
    id: null as unknown as number,
    personId: null as unknown as number,
    fullName: '',
    address: '',
    email: '',
    phoneNumber: '',
    dui: '',
    age: 0,
    routePhoto: '',
    birthDate: "",
    gender: null as unknown as Gender,
    // assignedStudents: [] as AssignedStudentResponse[],
    createdAt: '',
})

const managerState = useManagers();
const managerStudentState = useManagerStudents();

// Instanciamos el servicio de estudiantes
const { getDetail } = managerState;

const { getSelects } = useStudents();

provide("managerStudentsContext", managerStudentState);
const { loading, deleteRecord, updateRecord, createRecord } = managerStudentState

const detailManager = ref<ManagerFullResponse>(getFullManagerData());
const photoPreview = ref<string>('');
const prefijo = import.meta.env.VITE_BASE_URL;
const pendingStudents = ref<PendingManagerStudentRow[]>([]);

const genderLabel = computed(() => {
    if (detailManager.value.gender === Gender.M) return 'Masculino';
    if (detailManager.value.gender === Gender.F) return 'Femenino';
    return '---';
});

const handleDelete = async (id: number) => {
    try {
        if (id) {
            const deleted = await ShowDeleteAlert(() => deleteRecord(id));
            if (deleted) {
                await getByManagerId(currentManagerId.value as number);
            }
        }
    } catch (error) {
        console.error("No se pudo eliminar el curso");
        console.error(error);
    } 
}

const handleToggleRelation = async (id: number, newRelationType: ParentType, newEmergencyContact: boolean) => {
    try {
        if (id) {
            await updateRecord(id, {
                relationType: newRelationType,
                emergencyContact: newEmergencyContact
            });
            await getByManagerId(currentManagerId.value as number);
        }
    } catch (error) {
        console.error("No se pudo editar el registro");
        console.error(error);
    }
}

const handleAddStudent = (student: StudentSimpleResponse) => {
    const yaPendiente = pendingStudents.value.some(s => s.id === student.id);
    const yaAsignado = managerStudentState.studentsByManager.value.some(s => s.studentId === student.id);

    if (!yaPendiente && !yaAsignado) {
        pendingStudents.value.push({
            ...student,
            relationType: null,
            emergencyContact: false,
        });
    }
};

const handleRemoveStudent = (studentId: number) => {
    pendingStudents.value = pendingStudents.value.filter(s => s.id !== studentId);
};

const handleSaveStudent = async (row: PendingManagerStudentRow) => {
    try {
        if (!row.relationType || !currentManagerId.value) return;
        console.log(row);
        
        if (row.personId === detailManager.value.personId) {
            InfoMessageAlert('No se puede guardar', 'El estudiante no puede ser el mismo que el encargado.');
            return
        }
        
        await createRecord({
            studentId: row.id,
            managerId: currentManagerId.value,
            relationType: row.relationType,
            emergencyContact: row.emergencyContact,
        });

        handleRemoveStudent(row.id);
        await getByManagerId(currentManagerId.value);
    } catch (error) {
        console.error("No se pudo asociar al estudiante", error);
    }
};

const fetchStudentsForSelect = async (query: string) => {
    if (!query) return []; 
    try {
        const students = await getSelects({ search: query });
        return students.map(s => ({
            value: s.id,
            label: s.fullName,
            originalData: s
        }));
    } catch (e) {
        console.error("Error buscando alumnos", e);
        return [];
    }
};

const sendData = async () => {
    // const ok = await ShowCreateAlert(()=> handleGenerateEnrollment());
    // if(ok){
    //     console.log("Generando inscripciones...");  
    // }
    console.log("Generando asociaciones...");

}



function returnPage() {
    router.push({
        name: 'ManagerMagnament',
    });
}

// al cambiar de página se piden los estudiantes de esa página
watch(managerStudentState.paginationPreAsociated.page, () => {
    if (currentManagerId.value) getByManagerId(currentManagerId.value);
});

onMounted(async () => {
    try {
        loadDetail();
    } catch (e) {
        console.error('Falló la carga inicial', e);
    }
})

const loadDetail = async () => {
    if (idFormUrl) {
        currentManagerId.value = Number(idFormUrl);
        detailManager.value = await getDetail(currentManagerId.value);
        photoPreview.value = detailManager.value.routePhoto
            ? `${prefijo}${detailManager.value.routePhoto}`
            : '';
        await getByManagerId(currentManagerId.value);
    } else {
        console.warn("No se proporcionó ningún ID de encargado.");
    }
}

const getByManagerId = async (managerId: number) => {
    try {
        await managerStudentState.fetchByManagerId(managerId);

        // si se eliminó el último estudiante de la página, se vuelve a la última que sí tiene datos
        const { page, totalPages, changePage } = managerStudentState.paginationPreAsociated;
        if (page.value > 0 && page.value >= totalPages.value) {
            changePage(Math.max(0, totalPages.value - 1));
        }
    } catch (error) {
        console.error("Error al obtener los estudiantes asociados al encargado:", error);
    }
};
</script>

<style scoped>
/* las columnas dependen del ancho real de la vista (el menú lateral le quita espacio), no de la ventana */
.manager_page {
    container-type: inline-size;
    width: 94%;
    max-width: 1500px;
    margin: 0 auto;
    padding: 16px 0 40px;
    font-family: var(--font-v2);
}

.manager_page__back {
    margin-bottom: 12px;
    padding: 0 12px;
}

.manager_page__grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
}

.profile {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 24px;
    background: var(--color-third);
    border: 1px solid var(--color-lines);
    border-radius: 16px;
}

.profile__top {
    display: flex;
    align-items: center;
    gap: 18px;
}

.profile__id {
    min-width: 0;
}

.profile__photo {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 96px;
    height: 96px;
    border-radius: 24px;
    object-fit: cover;
    font-size: 38px;
    color: var(--color-text1);
    background: var(--color-sixth);
}

.profile__name {
    margin: 0;
    font-family: var(--font-decoration1);
    font-size: 21px;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -.01em;
    overflow-wrap: anywhere;
    color: var(--color-text-content);
}

.profile__since {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--color-text1);
}

.profile__contact {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.profile__contact li {
    display: flex;
    gap: 10px;
    font-size: 14px;
    line-height: 1.45;
    color: var(--color-text-content);
}

.profile__contact span {
    min-width: 0;
    overflow-wrap: anywhere;
}

.profile__contact svg {
    flex-shrink: 0;
    margin-top: 1px;
    font-size: 18px;
    color: var(--color-eight);
}

.profile__data {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: 16px;
    margin: 0;
    padding-top: 20px;
    border-top: 1px solid var(--color-lines);
}

.profile__data dt {
    font-size: 12px;
    color: var(--color-text1);
}

.profile__data dd {
    margin: 2px 0 0;
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-content);
}

@container (min-width: 860px) {
    .manager_page__grid {
        grid-template-columns: 300px minmax(0, 1fr);
        align-items: start;
    }

    .profile {
        position: sticky;
        top: 16px;
    }

    .profile__top {
        flex-direction: column;
        align-items: flex-start;
    }
}
</style>
