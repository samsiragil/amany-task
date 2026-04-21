<script setup>
const client = useSupabaseClient()
const { isOpen, close } = useQuickTask()

const saving = ref(false)

const form = ref({
  title: '',
  status: 'to_do',
  type: '',
  level: 'standalone',
  project_id: '',
  module_id: '',
  submodule_id: '',
  deploy_stage: '',
  due_date: '',
  page_section: '',
  property_name: '',
  notes: '',
  requester_ids: [],
})

// Load reference data
const { data: projects } = await useAsyncData('ref-projects', async () => {
  const { data } = await client.from('projects').select('id, name, slug, color').order('name')
  return data ?? []
})

const { data: allModules } = await useAsyncData('ref-modules', async () => {
  const { data } = await client.from('modules').select('id, project_id, name').order('name')
  return data ?? []
})

const { data: allSubmodules } = await useAsyncData('ref-submodules', async () => {
  const { data } = await client.from('submodules').select('id, module_id, name').order('name')
  return data ?? []
})

const { data: requesters } = await useAsyncData('ref-requesters', async () => {
  const { data } = await client.from('requesters').select('id, name').order('name')
  return data ?? []
})

// Filtered modules based on selected project
const filteredModules = computed(() => {
  if (!form.value.project_id) return []
  return allModules.value?.filter((m) => m.project_id === form.value.project_id) ?? []
})

// Filtered submodules based on selected module
const filteredSubmodules = computed(() => {
  if (!form.value.module_id) return []
  return allSubmodules.value?.filter((s) => s.module_id === form.value.module_id) ?? []
})

// Reset child selects when parent changes
watch(() => form.value.project_id, () => {
  form.value.module_id = ''
  form.value.submodule_id = ''
})

watch(() => form.value.module_id, () => {
  form.value.submodule_id = ''
})

function resetForm() {
  form.value = {
    title: '',
    status: 'to_do',
    type: '',
    level: 'standalone',
    project_id: '',
    module_id: '',
    submodule_id: '',
    deploy_stage: '',
    due_date: '',
    page_section: '',
    property_name: '',
    notes: '',
    requester_ids: [],
  }
}

async function handleSubmit() {
  if (!form.value.title.trim()) return

  saving.value = true

  try {
    const taskPayload = {
      title: form.value.title.trim(),
      status: form.value.status,
      level: form.value.level,
    }

    if (form.value.type) taskPayload.type = form.value.type
    if (form.value.project_id) taskPayload.project_id = form.value.project_id
    if (form.value.module_id) taskPayload.module_id = form.value.module_id
    if (form.value.submodule_id) taskPayload.submodule_id = form.value.submodule_id
    if (form.value.deploy_stage) taskPayload.deploy_stage = form.value.deploy_stage
    if (form.value.due_date) taskPayload.due_date = form.value.due_date
    if (form.value.page_section) taskPayload.page_section = form.value.page_section
    if (form.value.property_name) taskPayload.property_name = form.value.property_name
    if (form.value.notes) taskPayload.notes = form.value.notes

    const { data: task, error } = await client
      .from('tasks')
      .insert(taskPayload)
      .select('id')
      .single()

    if (error) throw error

    // Insert requester relations
    if (form.value.requester_ids.length > 0 && task) {
      const requesterRows = form.value.requester_ids.map((rid) => ({
        task_id: task.id,
        requester_id: rid,
      }))
      await client.from('task_requesters').insert(requesterRows)
    }

    resetForm()
    close()

    // Refresh dashboard data
    await refreshNuxtData()
  }
  catch (err) {
    console.error('Failed to create task:', err)
  }
  finally {
    saving.value = false
  }
}

function toggleRequester(id) {
  const idx = form.value.requester_ids.indexOf(id)
  if (idx === -1) {
    form.value.requester_ids.push(id)
  }
  else {
    form.value.requester_ids.splice(idx, 1)
  }
}

const taskTypes = [
  { value: 'feature', label: 'Feature' },
  { value: 'bug', label: 'Bug' },
  { value: 'improvement', label: 'Improvement' },
  { value: 'refactor', label: 'Refactor' },
  { value: 'case', label: 'Case' },
  { value: 'meeting_discuss', label: 'Meeting / Discuss' },
]

const taskStatuses = [
  { value: 'to_do', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

const taskLevels = [
  { value: 'standalone', label: 'Standalone' },
  { value: 'parent_issue', label: 'Parent Issue' },
  { value: 'child_subtask', label: 'Child Subtask' },
]

const deployStages = [
  { value: 'development', label: 'Development' },
  { value: 'staging', label: 'Staging' },
  { value: 'production', label: 'Production' },
  { value: 'hotfix', label: 'Hotfix' },
  { value: 'custom_branch', label: 'Custom Branch' },
]
</script>

<template>
  <Dialog :open="isOpen" @update:open="(val) => { if (!val) close() }">
    <DialogContent class="sm:max-w-[600px] max-h-[90vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>Tambah Task Baru</DialogTitle>
        <DialogDescription>Isi detail task. Hanya judul yang wajib diisi.</DialogDescription>
      </DialogHeader>

      <ScrollArea class="flex-1 -mx-6 px-6">
        <form id="quick-task-form" class="space-y-4 pb-4" @submit.prevent="handleSubmit">
          <!-- Title -->
          <div class="space-y-2">
            <Label for="title">Judul Task *</Label>
            <Input
              id="title"
              v-model="form.title"
              placeholder="e.g. Fix checkout flow for hotel booking"
              autofocus
            />
          </div>

          <!-- Row: Status + Type + Level -->
          <div class="grid grid-cols-3 gap-3">
            <div class="space-y-2">
              <Label>Status</Label>
              <Select v-model="form.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="s in taskStatuses" :key="s.value" :value="s.value">
                    {{ s.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>Type</Label>
              <Select v-model="form.type">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="t in taskTypes" :key="t.value" :value="t.value">
                    {{ t.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>Level</Label>
              <Select v-model="form.level">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="l in taskLevels" :key="l.value" :value="l.value">
                    {{ l.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <!-- Row: Project + Module + Submodule -->
          <div class="grid grid-cols-3 gap-3">
            <div class="space-y-2">
              <Label>Project</Label>
              <Select v-model="form.project_id">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in projects" :key="p.id" :value="p.id">
                    <span class="flex items-center gap-2">
                      <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: p.color }" />
                      {{ p.name }}
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>Module</Label>
              <Select v-model="form.module_id" :disabled="!filteredModules.length">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="m in filteredModules" :key="m.id" :value="m.id">
                    {{ m.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>Submodule</Label>
              <Select v-model="form.submodule_id" :disabled="!filteredSubmodules.length">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="s in filteredSubmodules" :key="s.id" :value="s.id">
                    {{ s.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <!-- Row: Deploy Stage + Due Date -->
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-2">
              <Label>Deploy Stage</Label>
              <Select v-model="form.deploy_stage">
                <SelectTrigger>
                  <SelectValue placeholder="Pilih..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="d in deployStages" :key="d.value" :value="d.value">
                    {{ d.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label for="due_date">Due Date</Label>
              <Input id="due_date" v-model="form.due_date" type="date" />
            </div>
          </div>

          <!-- Row: Page Section + Property Name -->
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-2">
              <Label for="page_section">Page / Section</Label>
              <Input id="page_section" v-model="form.page_section" placeholder="e.g. Checkout, Hotel Detail" />
            </div>
            <div class="space-y-2">
              <Label for="property_name">Property Name</Label>
              <Input id="property_name" v-model="form.property_name" placeholder="e.g. Puri Gangga" />
            </div>
          </div>

          <!-- Requesters -->
          <div class="space-y-2">
            <Label>Requester</Label>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="r in requesters"
                :key="r.id"
                type="button"
                class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                :class="form.requester_ids.includes(r.id)
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-accent border-input'"
                @click="toggleRequester(r.id)"
              >
                {{ r.name }}
              </button>
            </div>
          </div>

          <!-- Notes -->
          <div class="space-y-2">
            <Label for="notes">Notes</Label>
            <Textarea id="notes" v-model="form.notes" placeholder="Catatan tambahan..." rows="3" />
          </div>
        </form>
      </ScrollArea>

      <DialogFooter class="pt-4 border-t">
        <Button variant="outline" @click="close">Batal</Button>
        <Button type="submit" form="quick-task-form" :disabled="saving || !form.title.trim()">
          <svg v-if="saving" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1 animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          {{ saving ? 'Menyimpan...' : 'Simpan Task' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
