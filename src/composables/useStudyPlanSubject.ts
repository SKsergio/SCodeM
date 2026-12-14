import { ref, watch } from "vue";
import {//importamos las funciones del crud
    GetRecords,
    DeleteRecords,
    SaveRecord,
    PatchRecord,
    GetOneRecord,
    GetAllRecords
} from '@/services/Catalogues/GenericServices';
import { usePagination } from "./usePagination";
import { type StudyPlanSubjectEditResponse, type StudyPlanSubjectFilters, type StudyPlanSubjectRequest, type StudyPlanSubjectResponse, type StudyPlanSubjectSimpleResponse } from "@/interfaces/StudyPlan/StudyPlanSubjectInterface";

//pageSize: la malla de un grado se muestra completa, así que el modal del plan pide una página grande
export function useStudyPlanSubject(pageSize: number = 10) {
    const endpoint = 'core/study-plan-subjects';
    const records = ref<StudyPlanSubjectResponse[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);

    //filtros activos: se guardan para que cambiar de página o recargar tras guardar no los pierda
    //(search, studyPlanId, degreeId, fromDate, toDate)
    const filters = ref<StudyPlanSubjectFilters>({});

    //instanciando la paginacion
    const pagination = usePagination(pageSize);

    //listar
    const fetchAll = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await GetRecords<StudyPlanSubjectResponse>(endpoint, {
                ...filters.value,
                page: pagination.page.value,
                size: pagination.size.value
            });

            records.value = response.content;
            pagination.setPaginationData(response.totalElements, response.totalPages);
        } catch (e) {
            error.value = `Error obteniendo datos de ${endpoint}`;
            throw e;
        } finally {
            loading.value = false;
        }
    }

    //aplicar filtros (vuelve a la primera página)
    const applyFilters = async (newFilters: StudyPlanSubjectFilters) => {
        filters.value = newFilters;
        if (pagination.page.value !== 0) {
            pagination.changePage(0);
            return;
        }
        await fetchAll();
    }

    //crear
    const createRecord = async (data: StudyPlanSubjectRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: StudyPlanSubjectRequest): Promise<StudyPlanSubjectResponse> => {
        try {
            const record = await PatchRecord<StudyPlanSubjectRequest, StudyPlanSubjectResponse>(idRecord, data, endpoint);
            await fetchAll();
            return record;
        } catch (e) {
            console.error('Error al editar:', e);
            throw e;
        }
    }

    //eliminar
    const deleteRecord = async (idRecord: number) => {
        try {
            await DeleteRecords(idRecord, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al eliminar:', e);
            throw e;
        }
    };

    //obtener detalle
    const getDetail = async (idRecord: number): Promise<StudyPlanSubjectResponse> => {
        try {
            return await GetOneRecord<StudyPlanSubjectResponse>(endpoint, idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //obtener para edicion
    const getOntetoEdit = async (idRecord: number): Promise<StudyPlanSubjectEditResponse> => {
        try {
            return await GetOneRecord<StudyPlanSubjectEditResponse>(endpoint + "/edit", idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //para selects: materias de un plan (studyPlanId obligatorio), degreeId opcional para filtrar por grado
    const getSelects = async (studyPlanId: number, degreeId?: number): Promise<StudyPlanSubjectSimpleResponse[]> => {
        try {
            return await GetAllRecords<StudyPlanSubjectSimpleResponse>(endpoint + "/all", { studyPlanId, degreeId });
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //fetchAll relanza el error; aquí no hay quien lo capture, así que solo se registra
    watch([pagination.page, pagination.size], () => {
        fetchAll().catch(e => console.error(e));
    });

    return {
        records,
        loading,
        error,
        filters,
        pagination,
        fetchAll,
        applyFilters,
        createRecord,
        updateRecord,
        deleteRecord,
        getDetail,
        getOntetoEdit,
        getSelects,
    };
}
