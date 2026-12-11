// What a CompareOption takes from its Compare (Compare.vue, CompareOption.vue): the sign drawn
// before it, between it and the option before it (null: none).
import type { ComputedRef, InjectionKey } from 'vue'

export const COMPARE: InjectionKey<{ marker: ComputedRef<string | null> }> = Symbol('arao-compare')
