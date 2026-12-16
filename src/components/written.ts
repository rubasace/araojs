// Whether a template writes something: one that renders only comments (a v-if that is off) or
// blank text writes nothing, and is as if not given (Img's caption, Frame's). Call it in a render
// (a template), where the slot may be read.
import { Comment, Fragment, Text, type Slot, type VNode } from 'vue'

const blank = (nodes: VNode[]): boolean => nodes.every((n) =>
  n.type === Comment || (n.type === Text && !String(n.children ?? '').trim())
  || (n.type === Fragment && Array.isArray(n.children) && blank(n.children as VNode[])))

export function writes(slot: Slot | (() => unknown) | undefined): boolean {
  const nodes = slot?.() as VNode[] | undefined
  return !!nodes && !blank(nodes)
}
