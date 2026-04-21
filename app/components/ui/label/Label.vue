<script setup>
import { Label } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <Label v-bind="$attrs" :class="cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', props.class)">
    <slot />
  </Label>
</template>
