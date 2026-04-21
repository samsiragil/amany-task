# Amany Task — project rules

## Language: JavaScript only

This project is **pure JavaScript**. Do not introduce TypeScript.

- Use `.js` for all script files. Never create `.ts` files.
- Vue SFCs use `<script setup>` — never `<script setup lang="ts">`.
- No TypeScript syntax anywhere: no type annotations (`: string`, `: Record<...>`), no generics (`defineProps<T>()`, `useAsyncData<T>()`), no `as` casts, no `interface` / `type` declarations, no `import type`.
- For Vue props: use the runtime object form
  `defineProps({ foo: { type: String, default: undefined } })`
  — never `defineProps<Props>()`.
- For Vue emits: `defineEmits(['update:modelValue'])` — never the type-literal form.
- For pure pass-through components that just forward to a child (e.g. reka-ui primitives), use:
  ```
  defineOptions({ inheritAttrs: false })
  ```
  and `v-bind="$attrs"` on the child, instead of importing reka-ui prop types.
- Do not add `typescript` or `@types/*` dependencies.
- `nuxt.config.js` has `typescript.typeCheck: false` and `strict: false` — leave it that way.

## Stack

- Nuxt 4 + Vue 3, Tailwind v4, shadcn-vue (reka-ui primitives), Supabase.
- UI components live in `app/components/ui/` (shadcn-generated — still follow the JS rule above when editing).
- Server routes (Nitro) live in `server/api/`.

## Conventions

- Keep comments minimal — only when the WHY is non-obvious.
- Don't add backwards-compat shims or dead code. Delete instead.
