import { computed, ref } from "vue";
import {//importamos las funciones del crud
    GetRecords,
    DeleteRecords,
    SaveRecord,
    PatchRecord,
    GetOneRecord,
    GetAllRecords
} from '@/services/Catalogues/GenericServices';
//interfaces de items de esquema
import { type PeriodSchemeItemRequest, type PeriodSchemeItemResponse, type PeriodSchemaItemSimpleResponse } from "@/interfaces/Period/periodSchemeItemInterface";

// los items de un esquema son pocos y se necesitan todos para calcular el porcentaje usado,
const MAX_ITEMS = 100;

const round = (value: number) => Math.round(value * 100) / 100;

export function usePeriodSchemeItem() {
    const endpoint = 'catalogue/period-scheme-items';
    const records = ref<PeriodSchemeItemResponse[]>([]);
    const schemeId = ref<number | null>(null);
    const loading = ref(false);
    const error = ref<string | null>(null);

    const usedWeight = computed(() => round(records.value.reduce((sum, item) => sum + (item.weight ?? 0), 0)));
    const availableWeight = computed(() => round(Math.max(0, 100 - usedWeight.value)));

    const fetchAll = async () => {
        if (!schemeId.value) {
            records.value = [];
            return;
        }
        loading.value = true;
        error.value = null;

        try {
            const response = await GetRecords<PeriodSchemeItemResponse>(endpoint, {
                periodSchemeId: schemeId.value,
                page: 0,
                size: MAX_ITEMS
            });
            records.value = [...response.content].sort((a, b) => a.sortOrder - b.sortOrder);
        } catch (e) {
            error.value = `Error obteniendo datos de ${endpoint}`;
            throw e;
        } finally {
            loading.value = false;
        }
    }

    //cambia el esquema con el que se trabaja y carga sus items
    const loadScheme = async (id: number | null) => {
        schemeId.value = id;
        records.value = [];
        await fetchAll();
    }

    //crear
    const createRecord = async (data: PeriodSchemeItemRequest) => {
        try {
            await SaveRecord(data, endpoint);
            await fetchAll();
        } catch (e) {
            console.error('Error al crear:', e);
            throw e;
        }
    }

    //editar
    const updateRecord = async (idRecord: number, data: PeriodSchemeItemRequest): Promise<PeriodSchemeItemResponse> => {
        try {
            const record = await PatchRecord<PeriodSchemeItemRequest, PeriodSchemeItemResponse>(idRecord, data, endpoint);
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
    const getDetail = async (idRecord: number): Promise<PeriodSchemeItemResponse> => {
        try {
            return await GetOneRecord<PeriodSchemeItemResponse>(endpoint, idRecord);
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    const getSelects = async (periodSchemeId?: number): Promise<PeriodSchemaItemSimpleResponse[]> => {
        try {
            return await GetAllRecords<PeriodSchemaItemSimpleResponse>(endpoint + "/all", { periodSchemeId });
        } catch (e) {
            console.error('Error al obtener:', e);
            throw e;
        }
    }

    return {
        records,
        schemeId,
        loading,
        error,
        usedWeight,
        availableWeight,
        fetchAll,
        loadScheme,
        getDetail,
        createRecord,
        updateRecord,
        deleteRecord,
        getSelects,
    };
}
