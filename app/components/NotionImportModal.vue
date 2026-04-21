<script setup>
import { ref } from 'vue'

const isOpen = ref(false)
const isLoading = ref(false)
const file = ref(null)
const result = ref(null)

const emit = defineEmits(['imported'])

function open() {
  isOpen.value = true
  reset()
}

function reset() {
  file.value = null
  result.value = null
  isLoading.value = false
}

function handleFileChange(e) {
  const target = e.target
  if (target.files && target.files.length > 0) {
    file.value = target.files[0]
  }
}

async function handleImport() {
  if (!file.value) return

  isLoading.value = true
  result.value = null

  const formData = new FormData()
  formData.append('file', file.value)

  try {
    const response = await $fetch('/api/tasks/upload-notion', {
      method: 'POST',
      body: formData,
    })

    result.value = response
    emit('imported')
  }
  catch (err) {
    console.error(err)
    alert(err.data?.message || 'Terjadi kesalahan saat mengimpor.')
  }
  finally {
    isLoading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent class="sm:max-w-[600px] max-h-[85vh] overflow-y-hidden flex flex-col">
      <DialogHeader>
        <DialogTitle>Import Task dari Notion (CSV)</DialogTitle>
        <DialogDescription>
          Unggah file CSV yang diexport dari Notion untuk memindahkan task.
        </DialogDescription>
      </DialogHeader>

      <div class="py-4 flex-1 overflow-y-auto space-y-4">
        <div v-if="!result" class="space-y-2">
          <Label for="csv-file">File CSV</Label>
          <Input id="csv-file" type="file" accept=".csv" :disabled="isLoading" @change="handleFileChange" />
        </div>

        <div v-else class="space-y-4">
          <div class="p-3 bg-emerald-50 text-emerald-800 rounded-md text-sm flex justify-between items-center">
            <span>Berhasil diimport:</span>
            <strong class="text-lg">{{ result.success }} tasks</strong>
          </div>

          <div v-if="result.skipped?.length" class="space-y-2">
            <div class="p-3 bg-amber-50 text-amber-800 rounded-md text-sm">
              <span class="font-semibold block mb-2">Data Duplikat (Dilewati): {{ result.skipped.length }}</span>
              <ul class="list-disc pl-4 space-y-1 max-h-[250px] overflow-y-auto bg-white/50 p-2 rounded border border-amber-200">
                <li v-for="(taskTitle, i) in result.skipped" :key="i" class="text-xs">
                  {{ taskTitle }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" :disabled="isLoading" @click="isOpen = false">
          Tutup
        </Button>
        <Button v-if="!result" :disabled="!file || isLoading" @click="handleImport">
          <template v-if="isLoading">
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Mengimpor...
          </template>
          <template v-else>
            Import Data
          </template>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
