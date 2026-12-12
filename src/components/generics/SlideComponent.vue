<template>

    <PaginacionComponent :page="store.page" :total-items="store.totalElements" :items-per-page="store.size"
        :max-pages-shown="5" @change="store.changePage"></PaginacionComponent>
        

    <div class="slide__body" :class="{ 'is-loading': loading && records.length > 0 }" :aria-busy="loading">
        <LoadingBar :active="loading" />

        <div class="slide__cotainer" v-if="totalElements > 0">
            <CardRecordsComponent v-for="item in records" :key="item.id" :records="item"
                :store_id="props.store_id" :endpoint="props.endpoint">
                <template v-if="slots['card-actions']" #actions="{ record }">
                    <slot name="card-actions" :record="(record as T)" />
                </template>
            </CardRecordsComponent>
        </div>

        <div class="slide__cotainer" v-else-if="loading">
            <div class="skeleton-card" v-for="n in 6" :key="n"></div>
        </div>

        <div class="no_content" v-else>
            <h1>NO HAY REGISTROS PARA MOSTRAR</h1>
            <img src="../../assets/images/404preview.png" alt="404" srcset="">
        </div>
    </div>

    <PaginacionComponent :page="store.page" :total-items="store.totalElements" :items-per-page="store.size"
        :max-pages-shown="5" @change="store.changePage"></PaginacionComponent>
</template>

<script setup lang="ts" generic="T extends AbstractCatalog">
import { type AbstractCatalog } from '@/interfaces/Catalogues/CataloguesInterface';
import CardRecordsComponent from './CardRecordsComponent.vue';
import { useCatalogueStore } from '@/store/CatalogueStore';
import { storeToRefs } from 'pinia'
import PaginacionComponent from './PaginacionComponent.vue';
import LoadingBar from '@/components/loaders/LoadingBar.vue';
const props = defineProps<{ store_id: string, endpoint: string }>();
const slots = defineSlots<{
    'card-actions'?: (scope: { record: T }) => any
}>();
const store = useCatalogueStore<T>(props.store_id, props.endpoint)();

const { records, totalElements, loading } = storeToRefs(store);

</script>

<style>
@import url('@/css/variables.css');

.slide__body {
    position: relative;
}

/* recarga con tarjetas ya visibles: se atenúan y se bloquean los clics */
.slide__body .slide__cotainer {
    transition: opacity .2s ease;
}

.slide__body.is-loading .slide__cotainer {
    opacity: .5;
    pointer-events: none;
    transition-delay: .15s;
}

.skeleton-card {
    height: 200px;
    border-radius: 12px;
    background: linear-gradient(90deg, var(--color-sixth) 25%, var(--color-lines) 50%, var(--color-sixth) 75%);
    background-size: 200% 100%;
    animation: skeleton-card-shimmer 1.4s ease infinite;
}

@keyframes skeleton-card-shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
    .skeleton-card { animation: none; }
}

.slide__cotainer {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
    padding: 4px 0 16px;
}

.modal_creater {
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 30%;
}
</style>