<template>
    <div class="login">

        <button type="button" class="login__theme" :aria-label="isDark ? 'Activar modo claro' : 'Activar modo oscuro'"
            :title="isDark ? 'Modo claro' : 'Modo oscuro'" @click="toggleTheme">
            <SunIcon v-if="isDark" />
            <MoonIcon v-else />
        </button>

        <div class="login__shell">

            <!-- Panel de marca -->
            <aside class="login__brand">
                <div class="login__brand-content">
                    <img src="@/assets/images/tribe.png" alt="SIRIO" class="login__logo" />
                    <div class="login__brand-text">
                        <h2>SIRIO</h2>
                        <p>Tu sistema de gestión académica</p>
                    </div>
                </div>
                <span class="login__blob login__blob--1"></span>
                <span class="login__blob login__blob--2"></span>
            </aside>

            <!-- Formulario -->
            <section class="login__panel">
                <div class="login__header">
                    <h1>Bienvenido</h1>
                    <p>Ingresa tus credenciales para continuar</p>
                </div>

                <form class="login__form" novalidate @submit.prevent="handleLogin">

                    <div class="field">
                        <label for="login-email">Correo electrónico</label>
                        <div class="field__control">
                            <MailIcon class="field__icon" />
                            <input id="login-email" v-model.trim="form.email" type="email" name="email"
                                autocomplete="username" placeholder="usuario@correo.com" required
                                :disabled="loading" />
                        </div>
                    </div>

                    <div class="field">
                        <label for="login-password">Contraseña</label>
                        <div class="field__control">
                            <LockIcon class="field__icon" />
                            <input id="login-password" v-model="form.password"
                                :type="showPassword ? 'text' : 'password'" name="password"
                                autocomplete="current-password" placeholder="••••••••" required
                                :disabled="loading" />
                            <button type="button" class="field__toggle"
                                :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                                @click="showPassword = !showPassword">
                                <EyeOffIcon v-if="showPassword" />
                                <EyeIcon v-else />
                            </button>
                        </div>
                    </div>

                    <div class="login__options">
                        <a href="#" class="login__link" @click.prevent>¿Olvidaste tu contraseña?</a>
                    </div>

                    <p v-if="errorMessage" class="login__error" role="alert">
                        <ErrorIcon />
                        <span>{{ errorMessage }}</span>
                    </p>

                    <button type="submit" class="login__submit" :disabled="loading || !canSubmit">
                        <span v-if="loading" class="login__spinner" aria-hidden="true"></span>
                        <span>{{ loading ? 'Ingresando...' : 'Iniciar sesión' }}</span>
                    </button>
                </form>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { getErrorMessage } from '@/error/getError';

import MailIcon from '~icons/ri/mail-line';
import LockIcon from '~icons/ri/lock-2-line';
import EyeIcon from '~icons/ri/eye-line';
import EyeOffIcon from '~icons/ri/eye-off-line';
import ErrorIcon from '~icons/ri/error-warning-line';
import SunIcon from '~icons/ri/sun-line';
import MoonIcon from '~icons/ri/moon-clear-line';

const router = useRouter();
const { login } = useAuth();

const form = ref({
    email: '',
    password: ''
});

const loading = ref(false);
const showPassword = ref(false);
const errorMessage = ref('');

const canSubmit = computed(() => form.value.email !== '' && form.value.password !== '');

const isDark = ref(document.body.classList.contains('dark_mode'));
const toggleTheme = () => {
    isDark.value = !isDark.value;
    document.body.classList.toggle('dark_mode', isDark.value);
};

const handleLogin = async () => {
    if (!canSubmit.value || loading.value) return;

    errorMessage.value = '';
    loading.value = true;
    try {
        const success = await login(form.value);
        if (success) {
            const mustChangePassword = localStorage.getItem('must_change_password') === 'true';
            router.push(mustChangePassword ? '/change-password' : '/');
        } else {
            errorMessage.value = 'Credenciales incorrectas';
        }
    } catch (error) {
        errorMessage.value = getErrorMessage(error) || 'Credenciales incorrectas o error de servidor';
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.login {
    grid-column: 1 / -1;
    grid-row: 1 / -1;
    position: relative;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: clamp(16px, 4vw, 48px);
    background:
        radial-gradient(circle at 0% 0%, color-mix(in srgb, var(--color-eight) 18%, transparent), transparent 45%),
        radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--color-fourth) 18%, transparent), transparent 45%),
        var(--color-primary);
    color: var(--color-text-content);
    font-family: var(--font-v2), system-ui, sans-serif;
    transition: background-color .3s ease, color .3s ease;
}

.login__theme {
    position: absolute;
    top: clamp(12px, 3vw, 24px);
    right: clamp(12px, 3vw, 24px);
    z-index: 2;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--color-lines) 40%, transparent);
    background: var(--color-third);
    color: var(--color-text-content);
    font-size: 1.2rem;
    cursor: pointer;
    transition: transform .2s ease, background-color .3s ease;
}

.login__theme:hover {
    transform: rotate(15deg);
}

/* Contenedor principal */
.login__shell {
    width: min(100%, 980px);
    display: grid;
    grid-template-columns: 1fr 1fr;
    overflow: hidden;
    border-radius: 24px;
    background: var(--color-third);
    border: 1px solid color-mix(in srgb, var(--color-lines) 25%, transparent);
    box-shadow: 0 24px 60px -20px rgb(0 0 0 / .35);
    transition: background-color .3s ease;
}

/* Panel de marca */
.login__brand {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 32px;
    background: linear-gradient(135deg, var(--color-fourth), var(--color-seventh));
    color: #fff;
    text-align: center;
}

.login__brand-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
}

.login__logo {
    width: clamp(120px, 18vw, 200px);
    height: auto;
    filter: drop-shadow(0 10px 20px rgb(0 0 0 / .25));
}

.login__brand h2 {
    font-family: var(--font-v1), sans-serif;
    font-size: clamp(1.8rem, 3vw, 2.4rem);
    letter-spacing: .5px;
}

.login__brand p {
    font-size: 1rem;
    opacity: .85;
}

.login__blob {
    position: absolute;
    border-radius: 50%;
    background: rgb(255 255 255 / .12);
}

.login__blob--1 {
    width: 260px;
    height: 260px;
    top: -80px;
    left: -80px;
}

.login__blob--2 {
    width: 180px;
    height: 180px;
    bottom: -60px;
    right: -40px;
    background: color-mix(in srgb, var(--color-accent) 55%, transparent);
}

.login__panel {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    padding: clamp(28px, 5vw, 56px);
}

.login__header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    text-align: left;
}

.login__header h1 {
    font-size: clamp(1.6rem, 3vw, 2rem);
    line-height: 1.2;
}

.login__header p {
    line-height: 1.4;
    color: var(--color-text1);
    font-size: .95rem;
}

.login__form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.field label {
    font-size: .85rem;
    font-weight: 600;
}

.field__control {
    position: relative;
    display: flex;
    align-items: center;
}

.field__icon {
    position: absolute;
    left: 14px;
    font-size: 1.1rem;
    color: var(--color-text1);
    pointer-events: none;
    transition: color .2s ease;
}

.field__control input {
    width: 100%;
    height: 48px;
    padding: 0 44px 0 42px;
    border-radius: 12px;
    border: 1px solid color-mix(in srgb, var(--color-lines) 50%, transparent);
    background: var(--color-primary);
    color: var(--color-text-content);
    font: inherit;
    font-size: .95rem;
    outline: none;
    transition: border-color .2s ease, box-shadow .2s ease, background-color .3s ease;
}

.field__control input::placeholder {
    color: var(--color-text1);
    opacity: .6;
}

.field__control input:focus {
    border-color: var(--color-eight);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-eight) 20%, transparent);
}

.field__control:focus-within .field__icon {
    color: var(--color-eight);
}

.field__control input:disabled {
    opacity: .7;
    cursor: not-allowed;
}

.field__toggle {
    position: absolute;
    right: 8px;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--color-text1);
    font-size: 1.1rem;
    cursor: pointer;
}

.field__toggle:hover,
.field__toggle:focus-visible {
    color: var(--color-eight);
    background: color-mix(in srgb, var(--color-eight) 12%, transparent);
    outline: none;
}

.login__options {
    display: flex;
    justify-content: flex-end;
    margin-top: -6px;
}

.login__link {
    font-size: .85rem;
    font-weight: 600;
    color: var(--color-eight);
    text-decoration: none;
}

.login__link:hover {
    text-decoration: underline;
}

.login__error {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: .875rem;
    white-space: pre-line;
    color: var(--btn-danger);
    background: color-mix(in srgb, var(--btn-danger) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--btn-danger) 30%, transparent);
}

.login__error svg {
    flex-shrink: 0;
    margin-top: 2px;
}

.login__submit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    height: 48px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--color-fourth), var(--color-seventh));
    color: #fff;
    font: inherit;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 10px 24px -10px color-mix(in srgb, var(--color-eight) 70%, transparent);
    transition: transform .15s ease, box-shadow .2s ease, opacity .2s ease;
}

.login__submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 14px 28px -10px color-mix(in srgb, var(--color-eight) 80%, transparent);
}

.login__submit:active:not(:disabled) {
    transform: translateY(0);
}

.login__submit:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--color-eight) 45%, transparent);
    outline-offset: 2px;
}

.login__submit:disabled {
    opacity: .6;
    cursor: not-allowed;
}

.login__spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgb(255 255 255 / .4);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin .8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

/* Responsive */
@media (width < 820px) {
    .login__shell {
        grid-template-columns: 1fr;
        max-width: 460px;
    }

    .login__brand {
        padding: 28px 24px;
    }

    .login__brand-content {
        flex-direction: row;
        gap: 14px;
        text-align: left;
    }

    .login__logo {
        width: 64px;
    }

    .login__brand h2 {
        font-size: 1.5rem;
    }

    .login__brand p {
        font-size: .875rem;
    }
}

@media (width < 420px) {
    .login {
        padding: 12px;
        place-items: start center;
        padding-top: 72px;
    }

    .login__shell {
        border-radius: 18px;
    }
}

@media (prefers-reduced-motion: reduce) {
    * {
        transition: none !important;
        animation-duration: 0s !important;
    }
}
</style>
