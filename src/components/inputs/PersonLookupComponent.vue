<template>
    <!-- Busca a una persona ya registrada en el colegio (por DUI o correo) para agregarle este perfil
         en lugar de crear otra meentendes -->
    <section class="lookup box_panel panel_col">
        <div v-if="selected" class="lookup__selected">
            <div class="lookup__person">
                <span class="lookup__name">{{ selected.fullName }}</span>
                <span class="hint">{{ [selected.dui, selected.email].filter(Boolean).join(' · ') }}</span>
                <div class="lookup__badges">
                    <span v-for="p in profilesOf(selected)" :key="p" class="badge badge--yes">{{ PROFILE_LABELS[p] }}</span>
                </div>
            </div>
            <button type="button" class="btn btn-soft-danger lookup__btn" @click="clearSelection">
                Registrar otra persona
            </button>
        </div>

        <template v-else>
            <div class="lookup__form" @keydown.enter.prevent="runSearch">
                <div class="input__ct">
                    <label for="lookup-term">¿Ya está registrada en el colegio?</label>
                    <input id="lookup-term" v-model="term" class="input_st" type="text" autocomplete="off"
                        placeholder="Buscar por DUI o correo">
                </div>
                <button type="button" class="btn btn-soft-primary lookup__btn" :disabled="!canSearch || loading"
                    @click="runSearch">
                    <IconSearch aria-hidden="true" />
                    {{ loading ? 'Buscando…' : 'Buscar' }}
                </button>
            </div>

            <ul v-if="results.length" class="lookup__results">
                <li v-for="person in results" :key="person.id" class="lookup__result">
                    <div class="lookup__person">
                        <span class="lookup__name">{{ person.fullName }}</span>
                        <span class="hint">{{ [person.dui, person.email].filter(Boolean).join(' · ') }}</span>
                        <div class="lookup__badges">
                            <span v-for="p in profilesOf(person)" :key="p" class="badge badge--yes">{{ PROFILE_LABELS[p] }}</span>
                        </div>
                    </div>
                    <span v-if="hasProfile(person)" class="badge badge--warning">
                        Ya es {{ PROFILE_LABELS[profile].toLowerCase() }}
                    </span>
                    <button v-else type="button" class="btn btn-soft-success lookup__btn" @click="choose(person)">
                        Usar esta persona
                    </button>
                </li>
            </ul>
            <span v-else-if="searched && !loading" class="hint">
                No hay nadie con ese DUI o correo en el colegio: completa el formulario para registrarla.
            </span>
        </template>
    </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import IconSearch from '~icons/ri/search-line';
import { usePeople } from '@/composables/usePeople';
import { ErrorAlert } from '@/components/alerts/ErrorAlert';
import { type ApiError } from '@/interfaces/ApiError';
import { type PersonProfileType, type PersonSearchResponse } from '@/interfaces/InstitutionalPerson';

const props = defineProps<{
    profile: PersonProfileType,
    selected: PersonSearchResponse | null,
}>();

const emit = defineEmits<{
    (e: 'select', person: PersonSearchResponse): void
    (e: 'clear'): void
    // lo buscado, para no tener que volver a escribirlo en el formulario
    (e: 'not-found', criteria: { dui: string, email: string }): void
}>();

const PROFILE_LABELS: Record<PersonProfileType, string> = {
    teacher: 'Docente',
    manager: 'Encargado',
    student: 'Estudiante',
};

const { results, loading, searched, search, reset } = usePeople();
const term = ref('');

const criteria = computed(() => {
    const text = term.value.trim();
    if (text.includes('@')) return { dui: '', email: text };

    const digits = text.replace(/[\s-]/g, '');
    return { dui: /^\d{9}$/.test(digits) ? `${digits.slice(0, 8)}-${digits.slice(8)}` : '', email: '' };
});

const canSearch = computed(() => criteria.value.dui !== '' || criteria.value.email !== '');

const profileId = (person: PersonSearchResponse, type: PersonProfileType): number | null =>
    type === 'teacher' ? person.teacherId : type === 'manager' ? person.managerId : person.studentId;

const profilesOf = (person: PersonSearchResponse): PersonProfileType[] =>
    (Object.keys(PROFILE_LABELS) as PersonProfileType[]).filter(t => profileId(person, t) !== null);

const hasProfile = (person: PersonSearchResponse): boolean => profileId(person, props.profile) !== null;

const runSearch = async () => {
    if (!canSearch.value || loading.value) return;
    const searchedFor = criteria.value;
    try {
        await search(searchedFor.dui, searchedFor.email);
        if (!results.value.length) emit('not-found', searchedFor);
    } catch (e) {
        ErrorAlert(e as ApiError);
    }
};

const choose = (person: PersonSearchResponse) => {
    emit('select', person);
};

const clearSelection = () => {
    emit('clear');
};

const resetLookup = () => {
    term.value = '';
    reset();
};

defineExpose({ resetLookup });
</script>

<style scoped>
.lookup {
    padding: 14px 20px;
}

.lookup .hint {
    font-size: 13px;
}

.lookup__form {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 12px;
}

.lookup__form > .input__ct {
    flex: 1 1 200px;
}

.lookup__btn {
    gap: 6px;
    height: 38px;
    padding: 0 14px;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
}

.lookup__btn:disabled {
    cursor: not-allowed;
    opacity: .55;
}

.lookup__btn svg {
    width: 16px;
    height: 16px;
}

.lookup__results {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.lookup__result,
.lookup__selected {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid var(--color-lines);
    border-radius: 8px;
}

.lookup__selected {
    border-color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 10%, transparent);
}

.lookup__person {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.lookup__name {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-content);
}

.lookup__badges {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 2px;
}
</style>
