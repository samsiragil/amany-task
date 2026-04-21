<script setup>
import { DialogTitle } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <DialogTitle v-bind="$attrs" :class="cn('text-lg font-semibold leading-none tracking-tight', props.class)">
    <slot />
  </DialogTitle>
</template>
