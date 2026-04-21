<script setup>
const client = useSupabaseClient()
const { open } = useQuickTask()

// Stats
const { data: stats, refresh: refreshStats } = await useAsyncData('dashboard-stats', async () => {
  const [
    { count: totalTasks },
    { count: todoCount },
    { count: inProgressCount },
    { count: doneCount },
  ] = await Promise.all([
    client.from('tasks').select('*', { count: 'exact', head: true }),
    client.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'to_do'),
    client.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'in_progress'),
    client.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'done'),
  ])

  return {
    total: totalTasks ?? 0,
    todo: todoCount ?? 0,
    inProgress: inProgressCount ?? 0,
    done: doneCount ?? 0,
  }
})

// Recent tasks
const { data: recentTasks, refresh: refreshRecent } = await useAsyncData('recent-tasks', async () => {
  const { data } = await client
    .from('tasks')
    .select('id, title, status, type, created_at, project:projects(name, slug, color)')
    .order('created_at', { ascending: false })
    .limit(5)
  return data ?? []
})

// Project breakdown
const { data: projects, refresh: refreshProjects } = await useAsyncData('project-breakdown', async () => {
  const { data: projectList } = await client
    .from('projects')
    .select('id, name, slug, color')
    .order('name')

  if (!projectList) return []

  const results = await Promise.all(
    projectList.map(async (p) => {
      const { count } = await client
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', p.id)
      return { ...p, taskCount: count ?? 0 }
    }),
  )

  return results
})

const statCards = computed(() => [
  { label: 'Total Tasks', value: stats.value?.total ?? 0, color: 'text-foreground' },
  { label: 'To Do', value: stats.value?.todo ?? 0, color: 'text-blue-600' },
  { label: 'In Progress', value: stats.value?.inProgress ?? 0, color: 'text-amber-600' },
  { label: 'Done', value: stats.value?.done ?? 0, color: 'text-emerald-600' },
])

const statusLabel = {
  to_do: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
  archived: 'Archived',
}

const statusColor = {
  to_do: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  done: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-zinc-100 text-zinc-700',
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const importModal = ref()

function handleImportSuccess() {
  refreshStats()
  refreshRecent()
  refreshProjects()
}
</script>

<template>
  <div class="max-w-6xl mx-auto space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p class="text-muted-foreground text-sm mt-1">Overview semua task development kamu.</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" @click="importModal?.open()">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
          Import Notion
        </Button>
        <Button @click="open">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Tambah Task
        </Button>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card v-for="stat in statCards" :key="stat.label">
        <CardHeader class="pb-2">
          <CardDescription>{{ stat.label }}</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold" :class="stat.color">{{ stat.value }}</div>
        </CardContent>
      </Card>
    </div>

    <div class="grid md:grid-cols-3 gap-6">
      <!-- Recent Tasks -->
      <Card class="md:col-span-2">
        <CardHeader>
          <CardTitle class="text-base">Task Terbaru</CardTitle>
          <CardDescription>5 task terakhir yang dibuat</CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="!recentTasks?.length" class="text-center py-8 text-muted-foreground">
            <p>Belum ada task.</p>
            <Button variant="outline" size="sm" class="mt-3" @click="open">Buat task pertama</Button>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="task in recentTasks"
              :key="task.id"
              class="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div class="flex-1 min-w-0">
                <p class="font-medium text-sm truncate">{{ task.title }}</p>
                <div class="flex items-center gap-2 mt-1">
                  <span
                    v-if="task.project"
                    class="inline-flex items-center gap-1 text-xs"
                  >
                    <span
                      class="w-2 h-2 rounded-full inline-block"
                      :style="{ backgroundColor: task.project.color }"
                    />
                    {{ task.project.name }}
                  </span>
                  <span class="text-xs text-muted-foreground">{{ formatDate(task.created_at) }}</span>
                </div>
              </div>
              <Badge variant="secondary" :class="statusColor[task.status]">
                {{ statusLabel[task.status] }}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Project Breakdown -->
      <Card>
        <CardHeader>
          <CardTitle class="text-base">Projects</CardTitle>
          <CardDescription>Jumlah task per project</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-3">
            <div
              v-for="project in projects"
              :key="project.id"
              class="flex items-center justify-between"
            >
              <div class="flex items-center gap-2">
                <span
                  class="w-3 h-3 rounded-full"
                  :style="{ backgroundColor: project.color }"
                />
                <span class="text-sm font-medium">{{ project.name }}</span>
              </div>
              <Badge variant="secondary">{{ project.taskCount }}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    
    <!-- Import Modal -->
    <NotionImportModal ref="importModal" @imported="handleImportSuccess" />
  </div>
</template>
