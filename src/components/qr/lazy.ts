// Qr as the plugin registers it (plugin.ts) and the library exports it (index.ts): an async
// component, so that its code (Qr.vue, its encoder, its geometry and its lint's rules) is a chunk
// of its own, fetched when a slide first renders a QR, never by a deck without one. Every slide is
// set up when the deck is (Stage), so a deck with a QR fetches it as it starts, one request, in
// parallel with the rest.
// Until it is in, a placeholder holds the QR's place: the same box, its class ar-qr (its size and
// its tile from the library's stylesheet, where Qr.vue's style is: no shift when the code comes),
// the class and style written on the Qr (they fall through to it) and data-ar-busy, so that the
// export waits for it (core/exporter.ts), named for what it waits for, the chunk, the same for
// every placeholder: a chunk the export gave up on is not waited for again on a later page, and
// each code, once it is in, is busy by a name of its own (Qr.vue). It takes the Qr's props, so
// that none lands on it as an attribute. A chunk that fails to load (Vue says why, an error)
// leaves the same box, not busy (nothing will come), marked data-ar-qr-failed: no code there, and
// the skill's check-deck says so.
import { defineAsyncComponent, defineComponent, h } from 'vue'

const Pending = defineComponent({
  name: 'QrPending',
  props: ['value', 'logo', 'ecc', 'label', 'module', 'eyeOuter', 'eyeInner'],
  setup: (props) => () => h('div', { class: 'ar-qr', role: 'img', 'aria-label': props.label || props.value, 'aria-busy': 'true', 'data-ar-busy': 'qr chunk' }),
})
const Failed = defineComponent({
  name: 'QrFailed',
  props: ['value', 'logo', 'ecc', 'label', 'module', 'eyeOuter', 'eyeInner', 'error'], // error: Vue's, said by Vue already
  setup: (props) => () => h('div', { class: 'ar-qr', role: 'img', 'aria-label': props.label || props.value, 'data-ar-qr-failed': '' }),
})

export default defineAsyncComponent({
  loader: () => import('../Qr.vue'),
  loadingComponent: Pending,
  errorComponent: Failed,
  delay: 0,
  suspensible: false,
})
