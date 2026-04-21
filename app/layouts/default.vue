<script setup>
const { open } = useQuickTask()

const navigation = [
  { name: 'Dashboard', path: '/', icon: 'layout-dashboard' },
  { name: 'Tasks', path: '/tasks', icon: 'list-checks' },
]
</script>

<template>
  <div class="min-h-screen bg-background">
    <!-- Top Header -->
    <header class="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div class="flex h-14 items-center gap-4 px-6">
        <!-- Logo / App Name -->
        <div class="flex items-center gap-2 font-semibold text-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>
          <span>Amany Task</span>
        </div>

        <!-- Navigation -->
        <nav class="flex items-center gap-1 ml-6">
          <NuxtLink
            v-for="item in navigation"
            :key="item.path"
            :to="item.path"
            class="px-3 py-1.5 text-sm rounded-md transition-colors hover:bg-accent hover:text-accent-foreground"
            active-class="bg-accent text-accent-foreground font-medium"
          >
            {{ item.name }}
          </NuxtLink>
        </nav>

        <!-- Spacer -->
        <div class="flex-1" />

        <!-- Quick Add Button -->
        <Button size="sm" @click="open">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Quick Task
        </Button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="p-6">
      <slot />
    </main>

    <!-- Quick Task Modal (global) -->
    <QuickTaskModal />
  </div>
</template>
