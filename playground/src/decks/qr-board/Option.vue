<!-- One option of an A/B board: its letter and name (and a note beside them), what it shows (the
     default slot), and its status pinned to its corner: Decided (the owner's call, success) or
     Recommended (this board's pick, the accent), a Badge with pin on the option's card (a block
     .elevated makes a surface: the pin sits on its edge). -->
<template>
  <div :class="['qb-option', 'elevated', status && `qb-${status}`]">
    <div class="qb-head">
      <span class="qb-letter">{{ letter }}</span>
      <b>{{ title }}</b>
      <span v-if="sub" class="qb-sub">{{ sub }}</span>
    </div>
    <slot />
    <Badge v-if="status === 'decided'" tone="success" look="solid" pin="top-end">Decided</Badge>
    <Badge v-else-if="status === 'recommended'" tone="accent" look="solid" pin="top-end">Recommended</Badge>
  </div>
</template>

<script setup lang="ts">
defineProps<{ letter: string; title: string; sub?: string; status?: 'decided' | 'recommended' }>()
</script>
