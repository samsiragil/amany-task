<script setup>
import { ScrollAreaScrollbar, ScrollAreaThumb } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  orientation: { type: String, default: 'vertical' },
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <ScrollAreaScrollbar
    v-bind="$attrs"
    :orientation="props.orientation"
    :class="cn(
      'flex touch-none select-none transition-colors',
      props.orientation === 'vertical' && 'h-full w-2.5 border-l border-l-transparent p-px',
      props.orientation === 'horizontal' && 'h-2.5 flex-col border-t border-t-transparent p-px',
      props.class,
    )"
  >
    <ScrollAreaThumb class="relative flex-1 rounded-full bg-border" />
  </ScrollAreaScrollbar>
</template>
