<script setup>
import { Primitive } from 'reka-ui'
import { cn } from '@/lib/utils'
import { buttonVariants } from '.'

const props = defineProps({
  variant: { type: String, default: undefined },
  size: { type: String, default: undefined },
  class: { type: [String, Array, Object], default: undefined },
  as: { type: [String, Object, Function], default: 'button' },
  asChild: { type: Boolean, default: false },
})
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    :class="cn(buttonVariants({ variant: props.variant, size: props.size }), props.class)"
  >
    <slot />
  </Primitive>
</template>
