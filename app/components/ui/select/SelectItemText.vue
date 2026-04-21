<script setup>
import { SelectItemText } from 'reka-ui'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <SelectItemText v-bind="$attrs">
    <slot />
  </SelectItemText>
</template>
