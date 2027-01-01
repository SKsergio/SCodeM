import { computed, ref, type Ref } from 'vue';
import { personFormFields } from '@/composables/usePeople';
import { type PersonFormData, type PersonSearchResponse } from '@/interfaces/InstitutionalPerson';

// Lógica común de los modales de alta/edición de personas (docente, encargado, estudiante):
// persona encontrada con el buscador, datos que se copian de la búsqueda y vista previa de la foto.
export function usePersonForm<T extends PersonFormData>(form: Ref<T>, isEdit: () => boolean) {
    const prefijo = import.meta.env.VITE_BASE_URL;

    const selectedPerson = ref<PersonSearchResponse | null>(null);
    const photoPreview = ref('');

    // lo copiado desde el buscador: una nueva búsqueda lo reemplaza, pero nunca algo escrito a mano
    let fromLookup = { dui: '', email: '' };

    const setSavedPhoto = (routePhoto: string | null) => {
        photoPreview.value = routePhoto ? `${prefijo}${routePhoto}` : '';
    }

    const applyPerson = (person: PersonSearchResponse) => {
        selectedPerson.value = person;
        Object.assign(form.value, personFormFields(person));
        // el estudiante no tiene DUI en su formulario
        if ('dui' in form.value) form.value.dui = person.dui ?? '';
        setSavedPhoto(person.routePhoto);
    }

    const handleNotFound = (criteria: { dui: string, email: string }) => {
        for (const key of ['dui', 'email'] as const) {
            const value = criteria[key];
            if (!value || !(key in form.value)) continue;
            if (form.value[key] && form.value[key] !== fromLookup[key]) continue;
            form.value[key] = value;
            fromLookup[key] = value;
        }
    }

    const handleImage = (file: File) => {
        form.value.photo = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            photoPreview.value = e.target?.result as string;
        }
        reader.readAsDataURL(file);
    }

    const photoHint = computed(() => {
        if (isEdit()) return undefined;
        if (selectedPerson.value?.routePhoto) return 'Opcional: ya tiene foto';
        return selectedPerson.value ? undefined : 'Obligatoria';
    })

    const resetPerson = () => {
        selectedPerson.value = null;
        photoPreview.value = '';
        fromLookup = { dui: '', email: '' };
    }

    return {
        selectedPerson,
        photoPreview,
        photoHint,
        setSavedPhoto,
        applyPerson,
        handleNotFound,
        handleImage,
        resetPerson
    };
}
