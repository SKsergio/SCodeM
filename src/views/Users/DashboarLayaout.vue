<template>
    <!-- body to the system -->
    <main class="container__main">
        <router-view class="container__view" />
    </main>
    <!-- menu container -->
    <MenuComponent class="aside"></MenuComponent>
    <!-- responsive boton -->
    <div class="menu">
        <MenuBtnComponent :open="isMobileMenuOpen" @toggle="toggleMobileMenu"></MenuBtnComponent>
    </div>
</template>

<script setup lang="ts">
    import MenuBtnComponent from '@/components/buttons/MenuBtnComponent.vue';
    import MenuComponent from '@/components/templates/MenuComponent.vue';
    import { useLayout } from '@/composables/useLayout';

    //menu móvil: el estado vive en useLayout (compartido con MenuComponent)
    const { isMobileMenuOpen, toggleMobileMenu } = useLayout()
</script>

<style scoped>
    @import url('../../css/content.css');
</style>