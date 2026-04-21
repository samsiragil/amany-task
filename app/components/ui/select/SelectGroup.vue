<script setup>
import { SelectGroup } from 'reka-ui'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  class: { type: [String, Array, Object], default: undefined },
})
</script>

<template>
  <SelectGroup :class="cn('p-1 w-full', props.class)" v-bind="$attrs">
    <slot />
  </SelectGroup>
</template>
