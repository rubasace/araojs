<!-- A milestone of a Timeline (Timeline.vue), written inside it: its label (a date, a quarter),
     bold on a line of its own, and its text, the default slot, a size down.
       TimelineItem(label="Q2") A private beta
       TimelineItem(label="Q3" state="upcoming" v-step="3")
         p Self-serve sign-up
         p Usage-based pricing
     Its props:
       label   its label, over its text (none by default: its text alone)
       state   done, current or upcoming: its own, over what the Timeline says (its current, or
               its items' steps)
     One element, an li: its classes, its style (a token for it alone) and v-step go on it. Its
     state is data-ar-state on it (done, current, upcoming; none without one), the current one
     aria-current="step" too, which a screen reader says. Its look is the Timeline's (Timeline.vue).
     Outside a Timeline it warns, in development, and has its own state only. -->
<template>
  <li
    ref="el"
    class="ar-timeline-item"
    :data-ar-state="state ?? undefined"
    :aria-current="state === 'current' ? 'step' : undefined"
  ><strong class="ar-timeline-label" v-if="label">{{ label }}</strong><slot /></li>
</template>

<script setup lang="ts">
import { ref, type PropType } from 'vue'
import { SEQUENCE_STATES, type SequenceState } from '../core/sequence'
import { useSequenceState } from './sequence'

defineOptions({ name: 'TimelineItem' })

const props = defineProps({
  // its label, over its text
  label: String,
  // done, current or upcoming: its own state, over the Timeline's
  state: { type: String as PropType<SequenceState>, validator: (v: string) => SEQUENCE_STATES.includes(v as SequenceState) },
})

const el = ref<HTMLElement | null>(null)
const state = useSequenceState('timeline', el, () => props.state, 'TimelineItem', 'Timeline')
</script>
