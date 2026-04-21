<script setup>
import { SelectSeparator } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <SelectSeparator v-bind="$attrs" :class="cn('-mx-1 my-1 h-px bg-muted', props.class)" />
</template>
