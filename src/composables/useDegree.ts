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
import { type DegreeEditResponse, type DegreeRequest, type DegreeResponse } from "@/interfaces/Degree/DegreeInterface";
import { type CatalogueSimpleResponse } from "@/interfaces/Catalogues/CataloguesInterface";

export function useDegree() {
    const endpoint = 'catalogue/degrees';
    const records = ref<DegreeResponse[]>([]);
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
            const response = await GetRecords<DegreeResponse>(endpoint, {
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
    const createRecord = async (data: DegreeRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: DegreeRequest): Promise<DegreeResponse> => {
        try {
            const record = await PatchRecord<DegreeRequest, DegreeResponse>(idRecord, data, endpoint);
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
    const getDetail = async (idRecord: number): Promise<DegreeResponse> => {
        try {
            return await GetOneRecord<DegreeResponse>(endpoint, idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //obtener para edicion
    const getOntetoEdit = async (idRecord: number): Promise<DegreeEditResponse> => {
        try {
            return await GetOneRecord<DegreeEditResponse>(endpoint + "/edit", idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //para selects (educationLevelId opcional: sin el trae todos los grados)
    const getSelects = async (educationLevelId?: number): Promise<CatalogueSimpleResponse[]> => {
        try {
            return await GetAllRecords<CatalogueSimpleResponse>(endpoint + "/all", { educationLevelId });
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
