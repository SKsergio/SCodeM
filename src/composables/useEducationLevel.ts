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
import { type EducationLevelEditResponse, type EducationLevelRequest, type EducationLevelResponse } from "@/interfaces/EducationLevel/EducationLevelInterface";
import { type CatalogueSimpleResponse } from "@/interfaces/Catalogues/CataloguesInterface";

export function useEducationLevel() {
    const endpoint = 'catalogue/education-levels';
    const records = ref<EducationLevelResponse[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);

    //filtros activos: se guardan para que cambiar de página o recargar tras guardar no los pierda
    const filters = ref<Record<string, any>>({});

    //instanciando la paginacion
    const pagination = usePagination();

    //listar
    const fetchAll = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await GetRecords<EducationLevelResponse>(endpoint, {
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
    const applyFilters = async (newFilters: Record<string, any>) => {
        filters.value = newFilters;
        if (pagination.page.value !== 0) {
            pagination.changePage(0); //el watcher de paginación hace el fetch
            return;
        }
        await fetchAll();
    }

    //crear
    const createRecord = async (data: EducationLevelRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: EducationLevelRequest): Promise<EducationLevelResponse> => {
        try {
            const record = await PatchRecord<EducationLevelRequest, EducationLevelResponse>(idRecord, data, endpoint);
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
    const getDetail = async (idRecord: number): Promise<EducationLevelResponse> => {
        try {
            return await GetOneRecord<EducationLevelResponse>(endpoint, idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //obtener para edicion
    const getOntetoEdit = async (idRecord: number): Promise<EducationLevelEditResponse> => {
        try {
            return await GetOneRecord<EducationLevelEditResponse>(endpoint + "/edit", idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //para selects (usesStudyPlan opcional: true = solo los niveles que trabajan con plan de estudios)
    const getSelects = async (usesStudyPlan?: boolean): Promise<CatalogueSimpleResponse[]> => {
        try {
            return await GetAllRecords<CatalogueSimpleResponse>(endpoint + "/all", { usesStudyPlan });
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    watch([pagination.page, pagination.size], () => {
        fetchAll();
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
