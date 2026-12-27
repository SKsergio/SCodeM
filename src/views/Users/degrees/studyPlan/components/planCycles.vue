<template>
    <!-- Ciclos del grado que usan este plan: la estructura (cursos y periodos) se genera una vez por ciclo -->
    <div class="cycles">
        <h4 class="cycles__title">Ciclos con esta malla</h4>

        <p v-if="failed" class="hint cycles__msg">No se pudieron cargar los ciclos. Cierra la malla y vuelve a abrirla.</p>
        <p v-else-if="!cycles.length" class="hint cycles__msg">
            Ningún ciclo de este grado usa este plan. Crea uno en Ciclos académicos para generar su estructura.
        </p>

        <ul v-else class="cycles__list">
            <li v-for="cycle in cycles" :key="cycle.id" class="cycles__item">
                <div class="cycles__info">
                    <span class="cycles__name">{{ cycle.fullName }}</span>
                    <span class="hint">
                        Tutor: {{ cycle.tutorName }}
                        <template v-if="cycle.generatedSubjects"> · {{ cycle.generatedSubjects }} de {{ totalSubjects }}
                            materias con curso</template>
                    </span>
                </div>

                <span v-if="cycle.generatedSubjects" class="badge badge--yes">Estructura generada</span>
                <span v-else-if="cycle.status === StatusEnum.CLOSED" class="badge badge--no">Ciclo cerrado</span>
                <button v-else type="button" class="act-btn act-btn--main cycles__btn"
                    :disabled="!totalSubjects || cycle.id === activeId" @click="emit('generate', cycle)">
                    <IconStructure aria-hidden="true" /> Generar estructura
                </button>
            </li>
        </ul>
    </div>
</template>

<script lang="ts" setup>
import IconStructure from '~icons/ri/node-tree';
import { StatusEnum } from '@/enum/StatusEnum';
import { type PlanCycle } from '@/interfaces/AcademicCycle/AcademicCycleInterface';

defineProps<{
    cycles: PlanCycle[]
    totalSubjects: number       // materias de la malla del grado
    activeId: number | null     // ciclo que se está configurando
    failed: boolean
}>();

const emit = defineEmits<{
    (e: 'generate', cycle: PlanCycle): void
}>();
</script>

<style scoped>
.cycles {
    padding: 14px;
    font-size: 12px;
    border-radius: 10px;
    background: var(--color-sixth);
}

.cycles__title {
    margin: 0 0 10px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.cycles__msg {
    margin: 0;
}

.cycles__list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.cycles__item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 14px;
}

.cycles__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.cycles__name {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-content);
}

.cycles__btn {
    height: 36px;
    padding: 0 14px;
    font-size: 13px;
}

.cycles__btn:disabled {
    opacity: .5;
    cursor: not-allowed;
}
</style>
