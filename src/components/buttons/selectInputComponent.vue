<template>
  <select v-model="model" class="select-input">
    <option 
      v-for="opt in options" 
      :key="opt.value" 
      :value="opt.value"
    >
      {{ opt.label }}
    </option>
  </select>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: any
  options: { label: string; value: any }[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void
}>()

const model = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})
</script>
<style scoped>
.select-input {
  min-width: 180px;
  height: 40px;
  padding: 0 36px 0 12px;
  border: 1px solid var(--color-lines);
  border-radius: 8px;
  background-color: var(--color-primary);
  color: var(--color-text-content);
  font: inherit;
  font-size: .9rem;
  cursor: pointer;
  appearance: none;
  /* flechita dibujada con dos degradados para que tome el color del tema */
  background-image:
    linear-gradient(45deg, transparent 50%, var(--color-text1) 50%),
    linear-gradient(135deg, var(--color-text1) 50%, transparent 50%);
  background-position: calc(100% - 18px) 50%, calc(100% - 13px) 50%;
  background-size: 5px 5px;
  background-repeat: no-repeat;
  transition: border-color .2s ease, box-shadow .2s ease;
}

.select-input:focus {
  outline: none;
  border-color: var(--color-eight);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-eight) 25%, transparent);
}

.select-input option {
  background-color: var(--color-third);
  color: var(--color-text-content);
}
</style>
