<template>
    <div class="paginate">
        <p class="paginate__info">
            <template v-if="totalItems > 0">
                {{ $t('pagination.showing', { from: rangeFrom, to: rangeTo, total: totalItems }) }}
            </template>
            <template v-else>{{ $t('pagination.empty') }}</template>
        </p>

        <nav v-if="totalPages > 1" class="paginate__nav" :aria-label="$t('pagination.label')">
            <button type="button" class="paginate__btn paginate__btn--arrow" :disabled="current === 1"
                :aria-label="$t('pagination.prev')" @click="goTo(current - 1)">
                <PrevIcon aria-hidden="true" />
            </button>

            <template v-for="(item, index) in pages" :key="`${item}-${index}`">
                <span v-if="item === GAP" class="paginate__gap" aria-hidden="true">…</span>
                <button v-else type="button" class="paginate__btn" :class="{ 'is-active': item === current }"
                    :aria-current="item === current ? 'page' : undefined" @click="goTo(item)">
                    {{ item }}
                </button>
            </template>

            <button type="button" class="paginate__btn paginate__btn--arrow" :disabled="current === totalPages"
                :aria-label="$t('pagination.next')" @click="goTo(current + 1)">
                <NextIcon aria-hidden="true" />
            </button>
        </nav>
    </div>
</template>


<script setup lang="ts">
import { computed } from 'vue';
import PrevIcon from '~icons/ri/arrow-left-s-line';
import NextIcon from '~icons/ri/arrow-right-s-line';

const props = defineProps<{
    page: number, // base 0 (como el backend)
    size?: number,
    totalItems: number,
    itemsPerPage: number,
    maxPagesShown?: number
}>();

const emit = defineEmits<{
    (e: 'change', page: number): void
}>();

const GAP = 0 // marcador de "…" en la lista de páginas

// en la UI las páginas son base 1
const current = computed(() => props.page + 1)
const totalPages = computed(() => Math.max(1, Math.ceil(props.totalItems / Math.max(1, props.itemsPerPage))))

const rangeFrom = computed(() => props.page * props.itemsPerPage + 1)
const rangeTo = computed(() => Math.min(props.totalItems, (props.page + 1) * props.itemsPerPage))

/*
 * Lista de páginas con primera, última y una ventana alrededor de la actual:
 * 1 … 4 5 6 … 20. Con pocas páginas se muestran todas.
 */
const pages = computed<number[]>(() => {
    const total = totalPages.value
    const c = current.value
    const max = Math.max(5, props.maxPagesShown ?? 5)

    if (total <= max + 2) return Array.from({ length: total }, (_, i) => i + 1)

    const siblings = Math.max(1, Math.floor((max - 3) / 2))
    const windowSize = siblings * 2 + 1
    let start = Math.max(2, c - siblings)
    let end = Math.min(total - 1, c + siblings)

    // cerca de los extremos se amplía la ventana para que el ancho no salte
    if (start <= 3) { start = 2; end = Math.min(total - 1, 1 + windowSize + 1) }
    if (end >= total - 2) { end = total - 1; start = Math.max(2, total - windowSize - 1) }

    const list: number[] = [1]
    if (start > 2) list.push(GAP)
    for (let p = start; p <= end; p++) list.push(p)
    if (end < total - 1) list.push(GAP)
    list.push(total)
    return list
})

const goTo = (target: number) => {
    if (target < 1 || target > totalPages.value || target === current.value) return
    emit('change', target - 1)
}
</script>

<style>
.paginate {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px 20px;
    margin: 16px 0 10px;
    font-family: var(--font-v1);
}

.paginate__info {
    margin: 0;
    font-size: 13px;
    color: var(--color-text1);
    font-variant-numeric: tabular-nums;
}

.paginate__nav {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    background: var(--color-third);
    border: 1px solid var(--color-lines);
    border-radius: 10px;
}

.paginate__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 34px;
    height: 34px;
    padding: 0 8px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: var(--color-text-content);
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
}

.paginate__btn:hover:not(:disabled):not(.is-active) {
    background: var(--act-ghost-bg-hover);
}

.paginate__btn:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: 1px;
}

.paginate__btn.is-active {
    background: var(--act-main-bg);
    color: var(--act-main-text);
    font-weight: 600;
    cursor: default;
}

.paginate__btn--arrow {
    color: var(--color-text1);
}

.paginate__btn--arrow svg {
    width: 20px;
    height: 20px;
}

.paginate__btn:disabled {
    opacity: .35;
    cursor: not-allowed;
}

.paginate__gap {
    min-width: 24px;
    text-align: center;
    color: var(--color-text1);
    user-select: none;
}
</style>
