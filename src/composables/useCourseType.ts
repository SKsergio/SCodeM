import { ref, watch } from "vue";
import {
    GetRecords,
    DeleteRecords,
    SaveRecord,
    PatchRecord,
    GetOneRecord,
    GetAllRecords
} from '@/services/Catalogues/GenericServices';
import { usePagination } from "./usePagination";
import { type CourseTypeRequest, type CourseTypeResponse } from "@/interfaces/Course/CourseTypeInterface";
import { type CatalogueSimpleResponse } from "@/interfaces/Catalogues/CataloguesInterface";

export function useCourseType() {
    const endpoint = 'catalogue/course-types';
    const records = ref<CourseTypeResponse[]>([]);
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
            const response = await GetRecords<CourseTypeResponse>(endpoint, {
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
            pagination.changePage(0);
            return;
        }
        await fetchAll();
    }

    //crear
    const createRecord = async (data: CourseTypeRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: CourseTypeRequest): Promise<CourseTypeResponse> => {
        try {
            const record = await PatchRecord<CourseTypeRequest, CourseTypeResponse>(idRecord, data, endpoint);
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
    const getDetail = async (idRecord: number): Promise<CourseTypeResponse> => {
        try {
            return await GetOneRecord<CourseTypeResponse>(endpoint, idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }
    

    //para selects (el backend no acepta filtros en /all)
    const getSelects = async (): Promise<CatalogueSimpleResponse[]> => {
        try {
            return await GetAllRecords<CatalogueSimpleResponse>(endpoint + "/all");
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //lista con las reglas de cada tipo (requireCycle, isReinforcement...), que /all no devuelve
    const getAllWithRules = async (): Promise<CourseTypeResponse[]> => {
        try {
            const response = await GetRecords<CourseTypeResponse>(endpoint, { page: 0, size: 1000 });
            return response.content;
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
        getSelects,
        getAllWithRules,
    };
}
