// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxtjs/supabase', 'shadcn-nuxt'],

  css: ['~/assets/css/tailwind.css'],

  supabase: {
    redirect: false,
  },

  shadcn: {
    prefix: '',
    componentDir: './app/components/ui',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  // Project is pure JavaScript — disable Nuxt's TS typecheck tooling.
  typescript: {
    typeCheck: false,
    strict: false,
  },
})