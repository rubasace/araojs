<!-- A step of a Process (Process.vue), written inside it: its title (a word or two), bold on a
     line of its own, and its text, the default slot, a size down.
       ProcessStep(title="Define") One problem worth solving
       ProcessStep(title="Build" state="current")
         p The smallest fix
         p Shipped behind a flag
     Its props:
       title   its title, over its text (none by default: its text alone)
       state   done, current or upcoming: its own, over what the Process says (its current, or its
               steps' steps)
     One element, an li: its classes, its style (a token for it alone) and v-step go on it. Its
     number is the list's count, drawn in its chevron. Its state is data-ar-state on it (done,
     current, upcoming; none without one), the current one aria-current="step" too, which a screen
     reader says. Its look is the Process's (Process.vue). Outside a Process it warns, in
     development, and has its own state only. -->
<template>
  <li
    ref="el"
    class="ar-process-step"
    :data-ar-state="state ?? undefined"
    :aria-current="state === 'current' ? 'step' : undefined"
  ><strong class="ar-process-title" v-if="title">{{ title }}</strong><slot /></li>
</template>

<script setup lang="ts">
import { ref, type PropType } from 'vue'
import { SEQUENCE_STATES, type SequenceState } from '../core/sequence'
import { useSequenceState } from './sequence'

defineOptions({ name: 'ProcessStep' })

const props = defineProps({
  // its title, over its text
  title: String,
  // done, current or upcoming: its own state, over the Process's
  state: { type: String as PropType<SequenceState>, validator: (v: string) => SEQUENCE_STATES.includes(v as SequenceState) },
})

const el = ref<HTMLElement | null>(null)
const state = useSequenceState('process', el, () => props.state, 'ProcessStep', 'Process')
</script>
