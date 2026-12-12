<template>
  <button type="button" class="btn-filter" :class="{ 'is-active': active }" :aria-expanded="active">
    <IconFilter class="btn-filter__icon" />
    <span>Filtros</span>
    <IconArrow class="btn-filter__chevron" />
  </button>
</template>

<script setup lang="ts">
import IconFilter from '~icons/ri/filter-3-line';
import IconArrow from '~icons/ri/arrow-down-s-line';

defineProps<{
  active?: boolean
}>();
</script>

<style scoped>
.btn-filter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  margin: 16px 0 0 3%;
  padding: 0 12px 0 14px;

  font-family: var(--font-v1), system-ui, sans-serif;
  font-size: .875rem;
  font-weight: 500;
  color: var(--act-outline-text);

  background: var(--color-third);
  border: 1px solid var(--act-outline-border);
  border-radius: 8px;
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}

.btn-filter:hover {
  background: var(--act-outline-bg-hover);
  border-color: var(--act-outline-border-hover);
}

.btn-filter:focus-visible {
  outline: 2px solid var(--act-focus);
  outline-offset: 2px;
}

.btn-filter.is-active {
  background: var(--act-outline-bg-hover);
  border-color: var(--act-outline-border-hover);
}

.btn-filter__icon {
  width: 16px;
  height: 16px;
}

.btn-filter__chevron {
  width: 18px;
  height: 18px;
  color: var(--color-text1);
  transition: transform .2s ease;
}

.btn-filter.is-active .btn-filter__chevron {
  transform: rotate(180deg);
}
</style>
