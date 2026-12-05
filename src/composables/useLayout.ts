import { computed, ref, watch, watchEffect } from 'vue'

/*
 * Estado del layout compartido por toda la app (singleton a nivel de módulo):
 * tema oscuro, menú lateral colapsado (escritorio) y menú abierto (móvil).
 * Es la única fuente de verdad: las clases de <body> (dark_mode, responsive_mode)
 * se derivan de aquí y no se tocan a mano en los componentes.
 */

// Debe coincidir con las media queries de src/css/layaout.css y src/css/content.css
export const MOBILE_BREAKPOINT = 820

const THEME_KEY = 'theme'

const readTheme = (): boolean => {
    try {
        return localStorage.getItem(THEME_KEY) === 'dark'
    } catch {
        return false
    }
}

const mobileQuery = window.matchMedia(`(width < ${MOBILE_BREAKPOINT}px)`)

const isDark = ref(readTheme())
const isMobile = ref(mobileQuery.matches)
const isCollapsed = ref(false) // menú mini (solo escritorio)
const isMobileMenuOpen = ref(false) // menú desplegado (solo móvil)

// en móvil el menú se muestra completo al abrirse, nunca en modo mini
const isMiniMenu = computed(() => isCollapsed.value && !isMobile.value)
const isMenuHidden = computed(() => isMobile.value && !isMobileMenuOpen.value)

// solo reacciona al cruzar el breakpoint, no en cada evento resize
mobileQuery.addEventListener('change', (e) => {
    isMobile.value = e.matches
})

// al volver a escritorio se cierra el menú móvil, para no reabrirlo solo
watch(isMobile, (mobile) => {
    if (!mobile) isMobileMenuOpen.value = false
})

watchEffect(() => {
    document.body.classList.toggle('dark_mode', isDark.value)
    try {
        localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light')
    } catch {
        /* almacenamiento no disponible: el tema solo dura esta sesión */
    }
})

watchEffect(() => {
    document.body.classList.toggle('responsive_mode', isMiniMenu.value)
})

export function useLayout() {
    return {
        isDark,
        isMobile,
        isMiniMenu,
        isMenuHidden,
        isMobileMenuOpen,
        toggleTheme: () => { isDark.value = !isDark.value },
        toggleCollapsed: () => { isCollapsed.value = !isCollapsed.value },
        toggleMobileMenu: () => { isMobileMenuOpen.value = !isMobileMenuOpen.value },
    }
}
