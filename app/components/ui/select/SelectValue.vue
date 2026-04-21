<script setup>
import { SelectValue } from 'reka-ui'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <SelectValue v-bind="$attrs">
    <slot />
  </SelectValue>
</template>
