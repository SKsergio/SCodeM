import { ref, watch } from "vue";
import {//importamos las funciones del crud
    GetRecords,
    DeleteRecords,
    SaveRecord,
    PatchRecord,
    GetOneRecord,
    GetAllRecords
} from '@/services/Catalogues/GenericServices';
import { httPost } from '@/services/api';
import { usePagination } from "./usePagination";
//interfaces de maestros
import { type AcademicCycleRequest, type AcademicCycleResponse, type AcademicCycleSimpleResponse, type AcademicCycleFullResponse, type AcademicCycleEditResponse, type AcademicCycleDateRangeResponse, type GenerateStructureRequest, type GenerateStructureResponse } from "@/interfaces/AcademicCycle/AcademicCycleInterface";
import { type statusRequest } from "@/interfaces/StatusRequest";

export function useAcademicCycle() {
    const endpoint = 'core/academic-cycles';
    const records = ref<AcademicCycleResponse[]>([]);
    const loading = ref(false);
    const error = ref<String | null>(null);
    const dateAvailable = ref<AcademicCycleDateRangeResponse>()

    //instanciando la paginacion
    const pagination = usePagination();

    //listar
    const fetchAll = async (extraParams: Record<string, any> = {}) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await GetRecords<AcademicCycleResponse>(endpoint, {
                ...extraParams,
                page: pagination.page.value,
                size: pagination.size.value
            });

            records.value = response.content;
            pagination.setPaginationData(response.totalElements, response.totalPages);
        } catch (e) {
            error.value = `Error obteniendo datos de ${endpoint}`;
            console.error(e);
        } finally {
            loading.value = false;
        }
    }

    //crear
    const createRecord = async (data: AcademicCycleRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: AcademicCycleRequest): Promise<AcademicCycleResponse> => {
        try {
            const record = await PatchRecord<AcademicCycleRequest, AcademicCycleResponse>(idRecord, data, endpoint);
            await fetchAll();
            return record;
        } catch (e) {
            console.error('Error al editar:', e);
            throw e;
        }
    }

    //eliminar
    const deleteRecord = async (idRecord: number) => {
        loading.value = true;
        try {
            await DeleteRecords(idRecord, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al eliminar:', e);
            throw e;
        } finally {
            loading.value = false;
        }
    };

    //obtener detalle
    const getDetail = async (idRecord: number): Promise<AcademicCycleFullResponse> => {
        loading.value = true;
        try {
            const record = await GetOneRecord<AcademicCycleFullResponse>(endpoint, idRecord);
            return record;
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        } finally {
            loading.value = false;
        }
    }

    //obtener para eidcion
    const getOntetoEdit = async (idRecord: number): Promise<AcademicCycleEditResponse> => {
        loading.value = true;
        try {
            const fullUrl = endpoint + "/edit";
            const record = await GetOneRecord<AcademicCycleEditResponse>(fullUrl, idRecord);
            return record;
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        } finally {
            loading.value = false;
        }
    }

    const getSelects = async (): Promise<AcademicCycleSimpleResponse[]> => {
        const urlFinal = endpoint + "/all"
        try {
            const records = await GetAllRecords<AcademicCycleSimpleResponse>(urlFinal);
            return records;
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //ciclos que usan un plan de estudios. El backend no filtra por plan, pero nombre + versión son únicos
    //y el listado los trae juntos en studyPlanName: "Básica (2027)"
    const getByStudyPlan = async (plan: { name: string, version: string }): Promise<AcademicCycleResponse[]> => {
        try {
            const cycles: AcademicCycleResponse[] = [];
            let page = 0;
            let totalPages = 1;
            while (page < totalPages) {
                const response = await GetRecords<AcademicCycleResponse>(endpoint, { page, size: 200 });
                cycles.push(...response.content);
                totalPages = response.totalPages;
                page++;
            }
            return cycles.filter(c => c.studyPlanName === `${plan.name} (${plan.version})`);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    //crea los cursos del ciclo y sus periodos a partir de su plan de estudios
    const generateStructure = async (idCycle: number, data: GenerateStructureRequest): Promise<GenerateStructureResponse> => {
        try {
            return await httPost<GenerateStructureRequest, GenerateStructureResponse>(`${endpoint}/${idCycle}/generate-structure`, data);
        } catch (e) {
            console.error('Error al generar la estructura:', e);
            throw e;
        }
    }

    //cambiar estados
    const changeStatus = async (idRecord: number, status: statusRequest): Promise<AcademicCycleEditResponse> => {
        try {
            const urlFinal = endpoint + "/status"
            const record = await PatchRecord<statusRequest, AcademicCycleEditResponse>(idRecord, status, urlFinal);
            await fetchAll();
            return record;
        } catch (e) {
            console.error('Error al cambiar estado:', e);
            throw e;
        }
    }

    //obtener fecha disponible dentro del rango
    const getRangeDates = async (idAcademicCycle: number) => {
        try {
            const urlFinal = endpoint + "/range-dates"
            const response = await GetOneRecord<AcademicCycleDateRangeResponse>(urlFinal, idAcademicCycle);
            dateAvailable.value = response;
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
        pagination,
        fetchAll,
        getDetail,
        createRecord,
        updateRecord,
        deleteRecord,
        getOntetoEdit,
        changeStatus,
        getSelects,
        getRangeDates,
        getByStudyPlan,
        generateStructure,
        dateAvailable
    };
}