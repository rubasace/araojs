<!-- A table: a plain <table>, its rows in its slot, its props the table's own classes. Writing it
     is the same as writing table: the same element, the same classes, the same look (Slide.vue,
     and utilities.css: Tables), the same columns of figures found (core/figures.ts), raised the
     same (a surface), its modifiers the same (Table.rule-start, Table.elevated). It is there to be
     found by name, as the other components are; a plain table stays as good.
       Table(compact)
         caption Source: finance, unaudited
         thead
           tr
             th Region
             th.highlight 2025
         tbody
           tr
             td EMEA
             td 5.3
     Its rows are HTML, as in a table: thead, tbody, tfoot, tr, th, td, caption, col. No data or
     columns props: a table's cells are what it says. Its props, each the class of the same name
     on its table (Table(compact) is table.compact):
       compact   tighter cells (--ar-table-compact-pad-y, -x), for more rows
       num       every column but the first (its labels) a column of figures
       text      no column found to hold figures
     Its class and its style are the table's (its root), so every other class of a table is
     written on it as on a table. -->
<template>
  <table :class="{ compact, num, text }"><slot /></table>
</template>

<script setup lang="ts">
defineOptions({ name: 'Table' })

defineProps({
  // tighter cells: table.compact
  compact: Boolean,
  // every column but the first a column of figures: table.num
  num: Boolean,
  // no column found to hold figures: table.text
  text: Boolean,
})
</script>
