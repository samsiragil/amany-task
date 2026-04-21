<script setup>
import { ChevronDown } from 'lucide-vue-next'
import { SelectScrollDownButton } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <SelectScrollDownButton v-bind="$attrs" :class="cn('flex cursor-default items-center justify-center py-1', props.class)">
    <slot>
      <ChevronDown class="h-4 w-4" />
    </slot>
  </SelectScrollDownButton>
</template>
