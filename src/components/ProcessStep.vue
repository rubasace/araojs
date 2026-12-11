<!-- A step of a Process (Process.vue), written inside it: its title, its first element if a
     strong, a b, a time or a heading (bold, on a line of its own), and its text, a size down; the
     default slot holds both.
       ProcessStep
         strong Define
         p One problem worth solving
       ProcessStep(state="current") #[strong Build] The smallest fix
     Its prop:
       state   done, current or upcoming: its own, over what the Process says (its current, or its
               steps' steps)
     One element, an li: its classes, its style (a token for it alone) and v-step go on it. Its
     number is the list's count, drawn in its arrow. Its state is data-ar-state on it (done,
     current, upcoming; none without one), the current one aria-current="step" too, which a screen
     reader says. Its look is the Process's (Process.vue). Outside a Process it warns, in
     development, and has its own state only. -->
<template>
  <li
    ref="el"
    class="ar-process-step"
    :data-ar-state="state ?? undefined"
    :aria-current="state === 'current' ? 'step' : undefined"
  ><slot /></li>
</template>

<script setup lang="ts">
import { ref, type PropType } from 'vue'
import { SEQUENCE_STATES, type SequenceState } from '../core/sequence'
import { useSequenceState } from './sequence'

defineOptions({ name: 'ProcessStep' })

const props = defineProps({
  // done, current or upcoming: its own state, over the Process's
  state: { type: String as PropType<SequenceState>, validator: (v: string) => SEQUENCE_STATES.includes(v as SequenceState) },
})

const el = ref<HTMLElement | null>(null)
const state = useSequenceState('process', el, () => props.state, 'ProcessStep', 'Process')
</script>
