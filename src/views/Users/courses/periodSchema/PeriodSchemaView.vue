<template>
    <div class="conatiner__data_load">
        <div>
            <HeaderComponent
                :show-add="true"
                :title="'Esquemas de Periodos'"
                @open-modal="isModalOpen = true">
            </HeaderComponent>

            <!-- filtros -->
            <BtnFilterComponent :active="showFilters" @click="showFilters = !showFilters" />
            <FilterWrapper :show="showFilters" >
                <filters-component :endpoint="endpoint" :store_id="storeId" :config="degreeFilters"></filters-component>
            </FilterWrapper>

            <div class="conatiner_crud">
                <SlideComponent :endpoint="endpoint" :store_id="storeId">
                    <template #card-actions="{ record }">
                        <button type="button" class="btn btn-sm btn-icon btn-soft-success"
                            v-tooltip="$t('buttons.items')" :aria-label="$t('buttons.items')"
                            @click="openItems(record)">
                            <ItemsIcon />
                        </button>
                    </template>
                </SlideComponent>
            </div>

        </div>
        <CreateModalComponent v-model="isModalOpen" :store_id="storeId" :endpoint="endpoint"
            :title="'Registrar Nuevo Esquema de Periodo'" />
        <ModalSchemeItems v-model="isItemsModalOpen" :scheme="selectedScheme" />
    </div>

</template>

<script setup lang="ts">
    import HeaderComponent from '@/components/templates/HeaderComponent.vue';
    import SlideComponent from '@/components/generics/SlideComponent.vue';
    import { type PeriodSchemeInterface } from '@/interfaces/Catalogues/CataloguesInterface';//specific degree interface
    import { useCatalogueStore } from '@/store/CatalogueStore';
    import { onMounted, ref } from 'vue';
    import CreateModalComponent from '@/components/modals/CreateModalComponent.vue';
    import BtnFilterComponent from '@/components/buttons/BtnFilterComponent.vue';
    import FiltersComponent from '@/components/generics/FiltersComponent.vue';
    import FilterWrapper from '@/components/templates/FilterWrapper.vue';
    import { ErrorAlert } from '@/components/alerts/ErrorAlert';
    import { degreeFilters } from './filters';
    import { type ApiError } from '@/interfaces/ApiError';
    import ModalSchemeItems from './components/modalSchemeItems.vue';
    import ItemsIcon from '~icons/ri/list-ordered-2';

    //colapsar filtros
    const showFilters = ref(false);

    //VARIABLES
    const isModalOpen = ref(false)
    const isItemsModalOpen = ref(false)
    const selectedScheme = ref<PeriodSchemeInterface | null>(null)
    const storeId = 'catalogue-period-schemes';
    const endpoint = 'catalogue/period-schemes';

    const store = useCatalogueStore<PeriodSchemeInterface>(storeId, endpoint)()

    //MONTAJE
    onMounted(() => {
        store.loadEditableFields(['name', 'code']) //IMPORTANTYE CAMBIAR ESTO
        callRecords()
    })


    //FUNCIONES
    const openItems = (scheme: PeriodSchemeInterface) => {
        selectedScheme.value = scheme
        isItemsModalOpen.value = true
    }

    const callRecords = async () => {
        try {
            await store.fetchAll()
        } catch (error) {
            ErrorAlert({ status: 400, message: "Ocurrió un error al cargar los esquemas de periodos." } as ApiError);
        }
    }

</script>