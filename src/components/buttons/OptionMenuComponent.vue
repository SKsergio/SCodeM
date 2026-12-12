<template>
    <div class="menu-group" :class="{ 'is-open': isOpen, 'is-active': isActive, 'is-mini': mini }">
        <button type="button" class="menu-group__trigger" :aria-expanded="isOpen"
            :title="mini ? $t(labelKey) : undefined" :aria-label="$t(labelKey)" @click="onTriggerClick">
            <Component :is="itemMenu.icon" class="menu-group__icon" aria-hidden="true" />
            <span class="menu-group__label">{{ $t(labelKey) }}</span>
            <IconChevron v-if="itemMenu.hadSoons" class="menu-group__chevron" aria-hidden="true" />
        </button>

        <!-- grid-template-rows 0fr -> 1fr: despliegue suave sin calcular alturas -->
        <div v-if="itemMenu.hadSoons" class="menu-group__panel" :inert="!isOpen || mini">
            <ul class="menu-group__list">
                <li v-for="submenu in itemMenu.soons" :key="submenu.name">
                    <router-link :to="{ name: submenu.name }" class="menu-group__link"
                        active-class="is-current">
                        {{ $t(`menu.routes.${submenu.name}`) }}
                    </router-link>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
    import { type MenuItems } from '@/interfaces/templates/MenuInterFace';
    import { computed, ref, watch } from 'vue';
    import { useRoute } from 'vue-router';
    import IconChevron from '~icons/ri/arrow-down-s-line';

    const props = defineProps<{
        itemMenu: MenuItems
        mini?: boolean
    }>();

    const emit = defineEmits<{
        (e: 'expand'): void
    }>();

    const route = useRoute();
    const isOpen = ref(false);

    // se traduce con $t en el template (vue-i18n está en modo legacy, no usar useI18n())
    const labelKey = computed(() => `menu.categories.${props.itemMenu.label}`);

    // la categoría está activa si la ruta actual es uno de sus submenús
    const isActive = computed(() =>
        (props.itemMenu.soons ?? []).some(soon => soon.name === route.name)
    );

    // abre sola la categoría de la página en la que estás
    watch(isActive, (active) => {
        if (active) isOpen.value = true;
    }, { immediate: true });

    const onTriggerClick = () => {
        if (props.mini) {
            // en modo mini no hay espacio para el submenú: expandimos el menú y abrimos la categoría
            emit('expand');
            isOpen.value = true;
            return;
        }
        isOpen.value = !isOpen.value;
    };
</script>

<style scoped>
.menu-group {
    display: flex;
    flex-direction: column;
}

/* fila de la categoría */
.menu-group__trigger {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 40px;
    padding: 0 10px 0 12px;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text1);
    text-align: left;
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
}

.menu-group__trigger:hover {
    color: var(--color-text-content);
    background: var(--color-text-hover);
}

.menu-group__trigger:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: -2px;
}

.menu-group.is-active .menu-group__trigger {
    color: var(--color-text-content);
    font-weight: 600;
}

.menu-group__icon {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    transition: color .15s ease;
}

.menu-group.is-active .menu-group__icon {
    color: var(--color-accent);
}

.menu-group__label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: opacity .2s ease;
}

.menu-group__chevron {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    opacity: .7;
    transition: transform .25s ease, opacity .2s ease;
}

.menu-group.is-open .menu-group__chevron {
    transform: rotate(180deg);
}

/* submenú */
.menu-group__panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows .25s cubic-bezier(.2, .8, .2, 1);
}

.menu-group.is-open .menu-group__panel {
    grid-template-rows: 1fr;
}

.menu-group__list {
    min-height: 0;
    overflow: hidden;
    margin: 0 0 0 22px;
    padding: 0 0 0 12px;
    list-style: none;
    border-left: 1px solid var(--color-lines);
}

.menu-group__list li:first-child {
    margin-top: 4px;
}

.menu-group__list li:last-child {
    margin-bottom: 6px;
}

.menu-group__link {
    position: relative;
    display: block;
    padding: 7px 10px;
    margin: 1px 0;
    font-size: 13.5px;
    color: var(--color-text1);
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    border-radius: 6px;
    transition: background-color .15s ease, color .15s ease;
}

.menu-group__link:hover {
    color: var(--color-text-content);
    background: var(--color-text-hover);
}

.menu-group__link:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: -2px;
}

/* página actual: fondo de acento suave + marca sobre la línea del árbol */
.menu-group__link.is-current {
    color: var(--color-text-content);
    font-weight: 600;
    background: color-mix(in srgb, var(--color-accent) 14%, transparent);
}

.menu-group__link.is-current::before {
    content: '';
    position: absolute;
    left: -13px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    border-radius: 2px;
    background: var(--color-accent);
}

/* modo mini: solo iconos centrados */
.menu-group.is-mini .menu-group__trigger {
    justify-content: center;
    padding: 0;
}

.menu-group.is-mini .menu-group__label,
.menu-group.is-mini .menu-group__chevron {
    display: none;
}

.menu-group.is-mini .menu-group__panel {
    grid-template-rows: 0fr;
}

@media (prefers-reduced-motion: reduce) {
    .menu-group__panel,
    .menu-group__chevron {
        transition: none;
    }
}
</style>
