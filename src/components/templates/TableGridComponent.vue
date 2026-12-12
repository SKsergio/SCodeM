<template>
    <div class="table_section" :class="{ 'is-loading': loading && rows.length > 0 }" :aria-busy="loading">
        <LoadingBar :active="!!loading" />
        <table class="table-outline">
            <thead>
                <tr>
                    <th v-for="col in columns" :key="String(col.key)" :class="`col-${String(col.key)}`"
                        :style="col.width ? { width: col.width } : undefined">
                        {{ col.label }}
                    </th>
                </tr>
            </thead>

            <tbody>
                <tr v-for="(row, i) in rows" :key="row.id ?? i">
                    <td v-for="col in columns" :key="String(col.key)" :class="`col-${String(col.key)}`"
                        :style="col.width ? { width: col.width } : undefined">

                        <slot :name="`cell-${String(col.key)}`" :row="row" :column="col">
                            {{ row[col.key] }}
                        </slot>

                    </td>
                </tr>

                <!-- primera carga (aún sin filas): filas de esqueleto en lugar del aviso de vacío -->
                <template v-if="loading && rows.length === 0">
                    <tr v-for="n in 5" :key="`skeleton-${n}`" class="skeleton-row">
                        <td v-for="col in columns" :key="String(col.key)">
                            <span class="skeleton"></span>
                        </td>
                    </tr>
                </template>
            </tbody>
        </table>
        <div class="no_content" v-if="length == 0 && !loading">
            <h1>NO HAY REGISTROS PARA MOSTRAR</h1>
            <img src="../../assets/images/404preview.png" alt="404" srcset="">
        </div>
    </div>

</template>
<script setup lang="ts" generic="T extends { id?: number | string }">
import { type ColumnDefinition } from "@/interfaces/templates/TableInterface";
import LoadingBar from "@/components/loaders/LoadingBar.vue";

defineProps<{
    rows: T[];
    columns: ColumnDefinition<T>[];
    length: number
    loading?: boolean
}>();

</script>

<style scoped>
.table_section {
    position: relative;
    display: flex;
    width: 100%;
    flex-direction: column;
}

/* recarga con datos ya visibles: se atenúan las filas y se bloquean los clics */
.table-outline tbody {
    transition: opacity .2s ease;
}

.is-loading .table-outline tbody {
    opacity: .5;
    pointer-events: none;
    transition-delay: .15s;
}

.skeleton {
    display: block;
    height: 12px;
    width: 70%;
    border-radius: 6px;
    background: linear-gradient(90deg, var(--color-sixth) 25%, var(--color-lines) 50%, var(--color-sixth) 75%);
    background-size: 200% 100%;
    animation: skeleton-shimmer 1.4s ease infinite;
}

@keyframes skeleton-shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
    .skeleton { animation: none; }
}

.table-outline {
    width: 100%;
    font-size: 14px;
    font-family: var(--font-v2, sans-serif);
    background-color: var(--color-third);
    color: var(--color-text-content);
    border-collapse: separate; 
    border-spacing: 0;
    border: 1px solid var(--color-lines);
    border-radius: 12px;
    box-shadow: var(--color-shadows);
    overflow: hidden;
}

/* Encabezados */
.table-outline thead th {
    background-color: var(--color-fourth);
    color: var(--color-on-brand);
    padding: 14px 16px;
    text-align: left;
    font-weight: 600;
    text-transform: uppercase; 
    font-size: 12px;
    letter-spacing: 0.5px;
    border-bottom: 2px solid var(--color-primary); 
}

.table-outline tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-lines); /* Línea divisoria entre filas */
    transition: background-color 0.2s ease; /* Hover suave */
    font-variant-numeric: tabular-nums; /* notas y porcentajes alineados en columna */
}

.table-outline tbody tr:last-child td {
    border-bottom: none;
}

.table-outline tbody tr:hover td {
    background-color: var(--table-hover);
}

/* ESTADO: Sin Registros (404) */
.no_content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    margin-top: 15px;
    background-color: var(--color-sixth);
    border: 1px dashed var(--color-fourth);
    border-radius: 12px;
}

.no_content h1 {
    font-size: 16px;
    font-weight: 500;
    color: var(--color-text1);
    margin-bottom: 20px;
    text-align: center;
}

.no_content img {
    max-width: 200px;
    opacity: 0.6;
    filter: grayscale(30%);
}

/* Responsive */
@media (max-width: 768px) {
    .table-outline {
        font-size: 13px;
    }
    .table-outline th,
    .table-outline td {
        padding: 10px 12px;
    }
}
</style>