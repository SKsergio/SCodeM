<template>
    <aside class="menu_bar" :class="{ 'hidden_menu': isMenuHidden, 'mini_barra': isMiniMenu }">
        <!-- cabecera: logo + institución + contraer -->
        <header class="menu__brand">
            <button type="button" class="menu__logo" :title="isMiniMenu ? $t('menu.expand') : undefined"
                :aria-label="isMiniMenu ? $t('menu.expand') : $t('menu.collapse')" @click="toggleCollapsed">
                <logoComponent class="menu__logo-svg" />
            </button>
            <span class="menu__institution">{{ institutionName ?? $t('menu.defaultInstitution') }}</span>
            <button type="button" class="menu__icon-btn menu__collapse" :title="$t('menu.collapse')"
                :aria-label="$t('menu.collapse')" @click="toggleCollapsed">
                <IconCollapse />
            </button>
        </header>

        <!-- navegación -->
        <nav class="menu__nav" :aria-label="$t('menu.section')">
            <span class="menu__section-title">{{ $t('menu.section') }}</span>
            <ul class="menu__list">
                <li v-for="item in items" :key="item.label">
                    <OptionMenuComponent :item-menu="item" :mini="isMiniMenu" @expand="toggleCollapsed" />
                </li>
            </ul>
        </nav>

        <!-- pie: institución, tema y usuario -->
        <footer class="menu__footer">
            <div v-if="tenantsAvailable.length > 1" class="menu__tenant">
                <span class="menu__field-label">{{ $t('menu.tenant') }}</span>
                <!-- el valor es el accessId (colegio + rol): un usuario puede tener varios perfiles en el mismo colegio -->
                <Multiselect v-model="targetAccess" :options="tenantsAvailable" valueProp="accessId" label="tenantName"
                    class="custom-select-modal" :searchable="true" :can-clear="false" openDirection="top"
                    :placeholder="$t('menu.tenantPlaceholder')" :noOptionsText="$t('menu.noOptions')"
                    :noResultsText="$t('menu.noResults')">
                    <template #singlelabel="{ value }">
                        <div class="multiselect-single-label">
                            {{ value.tenantName }} · {{ $te(`roles.${value.roleName}`) ? $t(`roles.${value.roleName}`) : value.roleName }}
                        </div>
                    </template>
                    <template #option="{ option }">
                        {{ option.tenantName }} · {{ $te(`roles.${option.roleName}`) ? $t(`roles.${option.roleName}`) : option.roleName }}
                    </template>
                </Multiselect>
            </div>

            <label class="menu__theme" :title="isMiniMenu ? $t('menu.darkMode') : undefined">
                <IconMoon v-if="!isDark" class="menu__theme-icon" aria-hidden="true" />
                <IconSun v-else class="menu__theme-icon" aria-hidden="true" />
                <span class="menu__theme-label">{{ $t('menu.darkMode') }}</span>
                <input v-model="isDark" type="checkbox" class="menu__switch" role="switch"
                    :aria-label="$t('menu.darkMode')">
            </label>

            <div class="menu__user">
                <span class="menu__avatar" aria-hidden="true">{{ userInitials }}</span>
                <div class="menu__user-info">
                    <span class="menu__user-name" :title="currentUser?.email">{{ currentUser?.email }}</span>
                    <span class="menu__user-role">{{ $te(roleKey) ? $t(roleKey) : currentUser?.role }}</span>
                </div>
                <button type="button" class="menu__icon-btn menu__logout" :title="$t('menu.logout')"
                    :aria-label="$t('menu.logout')" @click="logout">
                    <IconLogout />
                </button>
            </div>
        </footer>
    </aside>
</template>

<script setup lang="ts">
import { watch, ref, type Ref, onMounted, computed } from 'vue';
import IconMoon from '~icons/ri/moon-line'
import IconSun from '~icons/ri/sun-line'
import IconCollapse from '~icons/ri/side-bar-line'
import IconLogout from '~icons/ri/logout-box-r-line'
import logoComponent from '../generics/logoComponent.vue';
import OptionMenuComponent from '../buttons/OptionMenuComponent.vue';
import { menuItems } from '@/utils/Menu'
import { type MenuItems } from '@/interfaces/templates/MenuInterFace';
import { useAuth } from '@/composables/useAuth';
import { useLayout } from '@/composables/useLayout';
import { type userTenantSummaryDTO } from '@/interfaces/templates/TenantInterface.js';
import Multiselect from '@vueform/multiselect';
import '@vueform/multiselect/themes/default.css';

// el estado del layout (tema, menú mini, menú móvil) vive en useLayout
const { isDark, isMiniMenu, isMenuHidden, toggleCollapsed } = useLayout()
const items = ref<MenuItems[]>([])
const { logout, currentUser, switchTenant, currentTenantId, getTenantByUser, isCurrentAccess } = useAuth();

const tenantsAvailable = ref<userTenantSummaryDTO[]>([]);
// accessId del perfil seleccionado; se fija cuando llega la lista de perfiles
const targetAccess: Ref<number | null> = ref(null);

// nombre de la institución actual (tenant); si no se conoce, el template usa el nombre por defecto.
// Los textos se traducen con $t en el template: vue-i18n está en modo legacy (no usar useI18n()).
const institutionName = computed(() =>
    tenantsAvailable.value.find(t => t.tenantId === currentTenantId.value)?.tenantName ?? null
);

// iniciales para el avatar a partir del correo: "juan.perez@..." -> "JP"
const userInitials = computed(() => {
    const local = (currentUser.value?.email ?? '').split('@')[0] ?? '';
    const parts = local.split(/[._\-\s]+/).filter(Boolean);
    const initials = parts.length > 1
        ? (parts[0]![0]! + parts[1]![0]!)
        : local.slice(0, 2);
    return initials.toUpperCase() || '?';
});

const roleKey = computed(() => `roles.${currentUser.value?.role ?? ''}`);

//chequear cambio de perfil
watch(() => targetAccess.value, async (newVal) => {
    const access = tenantsAvailable.value.find(a => a.accessId === newVal);
    if (access && !isCurrentAccess(access)) {
        await switchTenant(access);
    }
})

onMounted(async () => {
    items.value = menuItems.filter(item =>
        item.roles.includes(currentUser?.value?.role || '')
    );

    //obtener todos los tenants
    try {
        tenantsAvailable.value = await getTenantByUser()
        targetAccess.value = tenantsAvailable.value.find(isCurrentAccess)?.accessId ?? null
    } catch {
        tenantsAvailable.value = []
    }
});
</script>

<style scoped>
.menu_bar {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px 12px;
    background: var(--color-menu);
    border-right: 1px solid var(--color-lines);
    font-family: var(--font-v2), system-ui, sans-serif;
    overflow: hidden;
    white-space: nowrap;
}

.hidden_menu {
    left: -280px;
}

/* ---------- cabecera ---------- */
.menu__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 4px 12px;
    border-bottom: 1px solid var(--color-lines);
}

.menu__logo {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
}

.menu__logo:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: 2px;
}

.menu__logo-svg {
    width: 32px;
    height: 32px;
}

.menu__institution {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--font-decoration2), system-ui, sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--color-text-content);
}

/* botón de icono genérico (contraer, cerrar sesión) */
.menu__icon-btn {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    padding: 0;
    color: var(--color-text1);
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
}

.menu__icon-btn svg {
    width: 18px;
    height: 18px;
}

.menu__icon-btn:hover {
    color: var(--color-text-content);
    background: var(--color-text-hover);
}

.menu__icon-btn:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: 2px;
}

/* ---------- navegación ---------- */
.menu__nav {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding-top: 8px;
}

.menu__nav::-webkit-scrollbar {
    width: 4px;
}

.menu__nav::-webkit-scrollbar-thumb {
    background-color: var(--scroll-color);
    border-radius: 4px;
}

.menu__nav::-webkit-scrollbar-thumb:hover {
    background-color: var(--scroll-color-hover);
}

.menu__section-title {
    display: block;
    padding: 4px 12px 8px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--color-text1);
}

.menu__list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
}

/* ---------- pie ---------- */
.menu__footer {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 12px;
    border-top: 1px solid var(--color-lines);
}

.menu__tenant {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0 4px 6px;
}

.menu__field-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: var(--color-text1);
}

.menu__tenant :deep(.multiselect) {
    min-height: 36px;
    font-size: 13px;
}

/* fila del tema: toda la fila es clicable */
.menu__theme {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 40px;
    padding: 0 10px 0 12px;
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text1);
    border-radius: 8px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
}

.menu__theme:hover {
    color: var(--color-text-content);
    background: var(--color-text-hover);
}

.menu__theme-icon {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
}

.menu__theme-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* switch dibujado sobre el propio checkbox */
.menu__switch {
    appearance: none;
    position: relative;
    flex-shrink: 0;
    width: 34px;
    height: 20px;
    margin: 0;
    background: var(--color-lines);
    border-radius: 999px;
    cursor: pointer;
    transition: background-color .2s ease;
}

.menu__switch::before {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 1px 2px rgb(0 0 0 / .25);
    transition: transform .2s cubic-bezier(.2, .8, .2, 1);
}

.menu__switch:checked {
    background: var(--color-accent);
}

.menu__switch:checked::before {
    transform: translateX(14px);
}

.menu__switch:focus-visible {
    outline: 2px solid var(--act-focus);
    outline-offset: 2px;
}

/* usuario */
.menu__user {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 4px 0 6px;
}

.menu__avatar {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    font-size: 13px;
    font-weight: 700;
    color: var(--color-on-brand);
    background: var(--color-fourth);
    border-radius: 50%;
}

.menu__user-info {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    line-height: 1.25;
}

.menu__user-name {
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-content);
}

.menu__user-role {
    font-size: 12px;
    color: var(--color-text1);
}

.menu__logout:hover {
    color: var(--act-danger-text);
    background: var(--act-danger-bg);
}

/* ---------- modo mini (solo iconos) ---------- */
.mini_barra {
    width: 85px;
    padding-left: 10px;
    padding-right: 10px;
}

.mini_barra .menu__brand {
    justify-content: center;
    padding-left: 0;
    padding-right: 0;
}

.mini_barra .menu__institution,
.mini_barra .menu__collapse,
.mini_barra .menu__section-title,
.mini_barra .menu__tenant,
.mini_barra .menu__theme-label,
.mini_barra .menu__switch,
.mini_barra .menu__user-info {
    display: none;
}

.mini_barra .menu__theme {
    justify-content: center;
    padding: 0;
}

.mini_barra .menu__user {
    flex-direction: column;
    gap: 6px;
    padding: 8px 0 0;
}

@media (max-height: 660px) {
    .menu__footer {
        gap: 2px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .menu__switch,
    .menu__switch::before {
        transition: none;
    }
}
</style>
