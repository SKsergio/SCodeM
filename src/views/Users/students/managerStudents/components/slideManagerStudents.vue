<template>
    <div class="students">
        <section class="students__panel">
            <header class="students__head">
                <h2 class="students__title">Agregar estudiantes</h2>
                <p class="students__desc">Busca al estudiante, indica el parentesco y guárdalo.</p>
            </header>

            <Multiselect class="custom-select-modal students__search" v-model="alumnoSeleccionadoId"
                placeholder="Buscar por nombre..." :options="fetchStudents" :searchable="true" :filter-results="false"
                :resolve-on-load="false" :min-chars="2" :delay="300" :append-to-body="true"
                :aria="{ 'aria-label': 'Buscar estudiantes' }" @select="onStudentSelect">
                <template v-slot:nooptions>
                    <span class="students__select_msg">Escribe al menos 2 letras.</span>
                </template>
                <template v-slot:noresults>
                    <span class="students__select_msg">No se encontraron estudiantes.</span>
                </template>
            </Multiselect>

            <template v-if="pendingStudents.length">
                <h3 class="students__subtitle">
                    Por guardar <span class="badge badge--warning">{{ pendingStudents.length }}</span>
                </h3>
                <div class="students__grid">
                    <StudentRelationCard v-for="row in pendingStudents" :key="row.id" :student="row" pending
                        v-model:relation-type="row.relationType" v-model:emergency-contact="row.emergencyContact">
                        <template #actions>
                            <button type="button" class="act-btn act-btn--main students__main_action"
                                :disabled="!row.relationType" @click="saveNewStudent(row)">
                                <SaveIcon aria-hidden="true" /> Guardar
                            </button>
                            <button type="button" class="act-btn act-btn--ghost" @click="$emit('remove-student', row.id)">
                                <CloseIcon aria-hidden="true" /> Quitar
                            </button>
                        </template>
                    </StudentRelationCard>
                </div>
            </template>
        </section>

        <section>
            <header class="students__head">
                <h2 class="students__title">
                    Estudiantes a cargo <span class="badge badge--no">{{ totalElements }}</span>
                </h2>
            </header>

            <div v-if="studentsByManager.length" class="students__grid">
                <StudentRelationCard v-for="row in studentsByManager" :key="row.id" :student="row"
                    v-model:relation-type="row.relationType" v-model:emergency-contact="row.emergencyContact">
                    <template #actions>
                        <button type="button" class="act-btn act-btn--outline students__main_action"
                            @click="toggleRelation(row)">
                            <SaveIcon aria-hidden="true" /> Guardar cambios
                        </button>
                        <button type="button" class="act-btn act-btn--danger students__icon_btn"
                            :aria-label="`Eliminar a ${row.fullName}`" v-tooltip="'Eliminar'" @click="deleteRow(row)">
                            <DeleteIcon aria-hidden="true" />
                        </button>
                    </template>
                </StudentRelationCard>
            </div>

            <div v-else class="students__empty">
                <StudentsIcon class="students__empty_icon" aria-hidden="true" />
                <p>Este encargado aún no tiene estudiantes. Usa el buscador para agregar el primero.</p>
            </div>

            <PaginacionComponent v-if="totalElements > size" :page="page" :total-items="totalElements"
                :items-per-page="size" :max-pages-shown="5" @change="changePage" />
        </section>
    </div>
</template>

<script lang="ts" setup>
    import { ref, inject, onMounted, onUnmounted } from 'vue';
    import Multiselect from '@vueform/multiselect';
    import '@vueform/multiselect/themes/default.css';
    import type { useManagerStudents } from '@/composables/useManagerStudents';
    import SaveIcon from '~icons/ri/save-line';
    import DeleteIcon from '~icons/ri/delete-bin-line';
    import CloseIcon from '~icons/ri/close-line';
    import StudentsIcon from '~icons/ri/group-line';
    import StudentRelationCard from './StudentRelationCard.vue';
    import PaginacionComponent from '@/components/generics/PaginacionComponent.vue';
    import { type StudentSimpleResponse } from '@/interfaces/students/studentInterface';
    import { type AssignedStudentsTableRow, type PendingManagerStudentRow } from '@/interfaces/ManagerStudents/ManagerStudentsInterface';
    import { ParentType } from '@/enum/ParentType';

    defineProps<{
        pendingStudents: PendingManagerStudentRow[],
        fetchStudents: (query: string) => Promise<any[]>
    }>();

    const emit = defineEmits<{
        (e: 'toggle-relation', id: number, newRelationType: ParentType, newEmergencyContact: boolean): void,
        (e: 'view-details', id: number): void,
        (e: 'add-student', student: StudentSimpleResponse): void,
        (e: 'remove-student', studentId: number): void,
        (e: 'save-student', row: PendingManagerStudentRow): void,
        (e: 'delete', id: number): void,
    }>();

    const alumnoSeleccionadoId = ref(null);

    const onStudentSelect = (selectedOption: any, optionObject: any) => {
        if (optionObject && optionObject.originalData) {
            emit('add-student', optionObject.originalData);

            setTimeout(() => {
                alumnoSeleccionadoId.value = null;
            }, 100);
        }
    };

    onMounted(() => {
        document.body.classList.add('manager-students-ms-theme');
    });

    onUnmounted(() => {
        document.body.classList.remove('manager-students-ms-theme');
    });

    const { studentsByManager, paginationPreAsociated } = inject('managerStudentsContext') as ReturnType<typeof useManagerStudents>;
    const page = paginationPreAsociated.page;
    const size = paginationPreAsociated.size;
    const totalElements = paginationPreAsociated.totalElements;
    const changePage = paginationPreAsociated.changePage;

    function toggleRelation(record: AssignedStudentsTableRow) {
        emit('toggle-relation', record.id, record.relationType, record.emergencyContact)
    }

    function deleteRow(record: AssignedStudentsTableRow) {
        emit('delete', record.id)
    }

    function saveNewStudent(record: PendingManagerStudentRow) {
        if (!record.relationType) return;
        emit('save-student', record)
    }
</script>

<!-- Los colores de body.manager-students-ms-theme están en css/globalClases.css junto a .custom-select-modal -->

<style scoped>
.students {
    display: flex;
    flex-direction: column;
    gap: 32px;
    min-width: 0;
}

.students__panel {
    padding: 22px;
    background: var(--color-sixth);
    border-radius: 16px;
}

.students__head {
    margin-bottom: 16px;
}

.students__title,
.students__subtitle {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-family: var(--font-decoration1);
    font-weight: 600;
    color: var(--color-text-content);
}

.students__title {
    font-size: 20px;
    letter-spacing: -.01em;
}

.students__subtitle {
    margin: 24px 0 12px;
    font-size: 15px;
}

.students__desc {
    margin: 4px 0 0;
    font-size: 14px;
    color: var(--color-text1);
}

.students__search {
    max-width: 520px;
    margin: 0;
}

.students__select_msg {
    display: block;
    padding: 10px 14px;
    font-size: 14px;
    color: var(--color-text1);
}

/* tantas columnas como quepan, sin media queries */
.students__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr));
    gap: 16px;
}

.students__main_action {
    flex: 1;
}

.students__main_action:disabled {
    opacity: .45;
    cursor: not-allowed;
}

.students__icon_btn {
    width: 40px;
    padding: 0;
}

.students__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 44px 20px;
    border: 1px dashed var(--color-seccundary);
    border-radius: 16px;
    font-size: 14px;
    text-align: center;
    color: var(--color-text1);
}

.students__empty p {
    max-width: 36ch;
    margin: 0;
}

.students__empty_icon {
    font-size: 32px;
}
</style>
