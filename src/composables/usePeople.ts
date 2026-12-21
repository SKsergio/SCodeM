import { ref } from "vue";
import { GetAllRecords } from '@/services/Catalogues/GenericServices';
import { type PersonSearchResponse } from "@/interfaces/InstitutionalPerson";

// Datos personales de la persona encontrada, listos para prellenar el formulario de alta.
export const personFormFields = (person: PersonSearchResponse) => ({
    personId: person.id,
    firstName: person.firstName,
    secondName: person.secondName,
    firstLastName: person.firstLastName,
    secondLastName: person.secondLastName,
    address: person.address ?? '',
    phoneNumber: person.phoneNumber,
    email: person.email ?? '',
    gender: person.gender,
    birthDate: person.birthDate,
    photo: null,
});

// Personas ya registradas en el colegio actual. Se usa en los altas de docente, encargado y estudiante
// para encontrar a la persona y agregarle el perfil (mandando su id como personId) en lugar de duplicarla.
export function usePeople() {
    const endpoint = 'core/people/search';
    const results = ref<PersonSearchResponse[]>([]);
    const loading = ref(false);
    const searched = ref(false);

    const search = async (dui: string, email: string) => {
        loading.value = true;
        try {
            results.value = await GetAllRecords<PersonSearchResponse>(endpoint, {
                dui: dui.trim(),
                email: email.trim()
            });
            searched.value = true;
        } catch (e) {
            console.error('Error al buscar personas:', e);
            throw e;
        } finally {
            loading.value = false;
        }
    }

    const reset = () => {
        results.value = [];
        searched.value = false;
    }

    return {
        results,
        loading,
        searched,
        search,
        reset
    };
}
