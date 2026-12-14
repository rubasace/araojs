<!-- A picture. file="team.jpg" names a file in the project's images folder (src/images by default,
     set in the Vite plugin; subfolders allowed: "team/ana.jpg"); src="https://…" takes any URL instead.
       Img(file="team.jpg" fit="cover" position="center 30%" opacity="0.5" rounded alt="The team")
     Size: an Img has no size of its own. It takes the box its container gives it (the rest of the
     slide under the title, a side of split, a column of .cols, a zone) and fits the picture in:
       fit="contain"   the whole picture, centred, with empty bands if the shapes differ (default)
       fit="cover"     fills the box and crops what does not fit (default in the image zone of
                       image-left and image-right, and in a Background)
     In a plain block (no flex or grid around it) it is as wide as the block and as tall as the
     picture's shape makes it. For a box of your own, size it with a class: width and height, or
     one of them and the other auto to follow the picture's shape (.icon { height: 1em; width: auto }).
     A file and its src take the first that is given: file, then src.
     position: what stays in view when cropped, as CSS object-position ("center 30%", "left top")
     opacity: 0..1 · blur: px · rounded: the theme's middle radius step (--ar-radius-md, its --ar-radius); rounded="full" a circle; rounded="24" px
     alt: describe the picture when it says something; without alt it is decorative (alt="")
     src="/logo.svg" (root-relative: a file in public/) is served under Vite's base ("/talk/logo.svg").
     A file that is not in the folder (or a URL that does not load) shows a dashed box with its
     name, and its alt above it when there is one, in place of the picture, and a warning in the
     console during development.
     Names are case-sensitive, as on most servers: file="Team.jpg" is not team.jpg.
     Loading: every picture of the folder has its URL at hand from the start, so a slide never
     shows an empty box first; and every slide is in the page, so the browser fetches all the
     deck's pictures when it opens. Size them for the screen you present on: text and SVG stay sharp
     at any scale, but a photo is upscaled with the canvas, so on a 4K screen a full-slide picture
     wants ~3840 px wide (twice the size it shows at in canvas px); use WebP/AVIF/JPEG for photos.
     Until its picture has loaded (or failed) it carries data-ar-busy, set to its URL: the export
     waits for it, and for a URL that never answers only once (exporter.ts).
     Its caption, under the picture, small and centred: caption="…", plain text; or the caption
     template, when it needs markup (bold, a link, an icon), which wins when both are given (one that
     writes nothing, blank text or a v-if that is off, is none: the prop then, or no caption):
       Img(file="city.jpg" alt="The city at night, from the hill" caption="Taken from the hill, 2026")
       Img(file="city.jpg" alt="The city at night, from the hill")
         template(#caption) Taken from #[strong the hill], 2026
     With a caption it is a figure: the picture (an Img of the same props, but the caption), then
     the caption as its figcaption, read after the picture's alt. The figure takes the box its
     container gives it as the picture alone would (the body under the title, a side of split, a
     column of .cols, a zone: what lays its content out in a column or a grid), the picture taking
     the room the caption leaves; in a plain block, the picture is as tall as its shape makes it.
     Its classes and its style go on the figure (a class's width and height size the figure). The
     same on any slide. -->
<template>
  <figure v-if="written() || caption" class="ar-img-figure">
    <Img v-bind="picture" />
    <figcaption class="ar-img-caption"><slot v-if="written()" name="caption" /><template v-else>{{ caption }}</template></figcaption>
  </figure>
  <div
    v-else
    class="ar-img"
    :class="{ 'ar-img-missing': missing }"
    :style="box"
    :title="missing ? (alt ? `${alt} — ${name}` : name) : undefined"
    :role="missing && alt ? 'img' : undefined"
    :aria-label="missing && alt ? alt : undefined"
    :data-ar-busy="missing || shown === url ? undefined : url"
    @vue:before-mount="fresh"
  >
    <img
      v-if="!missing"
      ref="pic"
      :src="url"
      :alt="alt"
      :style="look"
      draggable="false"
      decoding="async"
      @load="loaded"
      @error="lost"
    />
    <span class="ar-img-name" v-else>
      <span class="ar-img-alt" v-if="alt">{{ alt }}</span>
      <span class="ar-img-file">{{ stem }}<wbr />{{ ext }}</span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { Comment, Fragment, Text, computed, ref, watch, watchEffect, type PropType, type VNode } from 'vue'
import { blurStyle, blurValue, fileUrl, imagesDir, isBlur, isOpacity, opacityValue, warnOnce, withBase } from '../core/image'

// its name: the figure of a captioned Img holds an Img, itself
defineOptions({ name: 'Img' })

const props = defineProps({
  file: String, // path inside the images folder
  src: String, // any URL, instead of file
  alt: { type: String, default: '' },
  fit: { type: String as PropType<'cover' | 'contain'>, validator: (v: string) => ['cover', 'contain'].includes(v) },
  position: String,
  opacity: { type: [Number, String], validator: isOpacity },
  blur: { type: [Number, String], validator: isBlur },
  rounded: { type: [Boolean, String, Number], default: false },
  caption: String, // plain text under the picture; the caption template wins over it
})

const slots = defineSlots<{
  // the caption with markup (bold, a link, an icon), over the caption prop
  caption?: () => unknown
}>()

// the caption template, when it writes something: one that renders only comments (v-if) or blank
// text is none, and the caption prop, if given, is the caption instead. Read in its render
const blank = (nodes: VNode[]): boolean => nodes.every((n) =>
  n.type === Comment || (n.type === Text && !String(n.children ?? '').trim())
  || (n.type === Fragment && Array.isArray(n.children) && blank(n.children as VNode[])))
const written = () => {
  const nodes = slots.caption?.() as VNode[] | undefined
  return !!nodes && !blank(nodes)
}

// what the figure's Img takes: every prop but the caption
const picture = computed(() => {
  const { caption: _, ...rest } = props
  return rest
})

const path = computed(() => props.file?.trim().replace(/^\.?\/+/, ''))
const url = computed(() => (path.value ? fileUrl(path.value) : withBase(props.src?.trim())))
const failed = ref<string | null>(null) // the URL that did not load, if it is still the current one
const missing = computed(() => !url.value || failed.value === url.value)

// the label of the placeholder: the file as written, or the last part of the URL
const name = computed(() => path.value || props.src?.split(/[?#]/)[0].split('/').filter(Boolean).pop() || '')
// break long names before the extension rather than mid-word
const dot = computed(() => name.value.lastIndexOf('.'))
const stem = computed(() => (dot.value > 0 ? name.value.slice(0, dot.value) : name.value))
const ext = computed(() => (dot.value > 0 ? name.value.slice(dot.value) : ''))

// (a captioned Img and the Img its figure holds both see a missing file: said once, warnOnce)
watchEffect(() => {
  if (path.value && !url.value) warnOnce(`files not found in ${imagesDir}`, path.value)
  else if (path.value == null && !props.src) warnOnce('no file or src given', '(empty)')
  else if (missing.value) warnOnce('pictures that did not load', name.value)
})

// the picture's own shape, once known: what sizes it where nothing else does (a plain block)
const ratio = ref<number | null>(null)
const shown = ref<string | null>(null) // the URL that has loaded
// What it knows of its picture is its <img>'s, the one it draws, for the src it has now: a new src
// (A, B, then A again asks A again) and a new <img> (as its caption comes and goes: the figure's
// picture is an Img of its own, and this one's <img> is new when it is gone) start unknown, busy
// until it answers; one taken out, still loading (an <img> does), says nothing. A new <img> may
// know at once (a picture the browser has at hand): read then, not waited for (complete: loaded
// with a width; without one, broken or a picture with no size of its own, an SVG with only a
// viewBox in some browsers: its decode() says which, if it is still that request's: asked counts
// them, one more at each src and each new <img>, so A, B, A again is another A than the first)
const pic = ref<HTMLImageElement | null>(null)
let asked = 0
function fresh() {
  asked++
  shown.value = null
  failed.value = null
}
watch(url, fresh)
watch(pic, (img) => {
  if (!img?.complete) return
  const ask = asked
  const still = () => pic.value === img && asked === ask
  if (img.naturalWidth > 0) know(img)
  else img.decode().then(() => still() && know(img), () => still() && (failed.value = url.value ?? null))
})
function lost(e: Event) {
  if (e.target === pic.value) failed.value = url.value ?? null
}
function loaded(e: Event) {
  if (pic.value && e.target === pic.value) know(pic.value)
}
function know(img: HTMLImageElement) {
  shown.value = url.value ?? null
  const { naturalWidth: w, naturalHeight: h } = img
  ratio.value = w > 0 && h > 0 ? w / h : null
}

const radius = (r: boolean | string | number) => {
  if (r === true || r === '') return 'var(--_ar-radius-md)'
  if (r === 'full') return '50%'
  if (typeof r === 'number' || (typeof r === 'string' && /^\d*\.?\d+$/.test(r))) return `${Number(r)}px`
  return typeof r === 'string' ? r || undefined : undefined // a CSS length: "1em", "12px"
}
const box = computed(() => ({
  borderRadius: radius(props.rounded),
  aspectRatio: !missing.value && ratio.value ? ratio.value : undefined,
}))
const look = computed(() => ({
  objectFit: props.fit,
  objectPosition: props.position,
  opacity: opacityValue(props.opacity),
  ...blurStyle(blurValue(props.blur), true),
}))
</script>

<style>
/* no size of its own: it fills the box its container gives it and fits the picture inside.
   Zero specificity: a class on it wins (set width and height both, or one plus width/height: auto
   to follow the picture's shape). Where its container has no height to give (a plain block), the
   picture's shape, learnt on load, sets it (aspect-ratio). */
:where(.ar-img) {
  position: relative; box-sizing: border-box; overflow: hidden;
  flex: 1 1 0; width: 100%; height: 100%; min-width: 0; min-height: 0;
}
.ar-img > img {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  display: block; object-fit: contain;
}
/* missing file: a dashed box (colour from --ar-placeholder-color, default the text colour; its corners the
   middle radius step) with its name */
.ar-img-missing {
  display: flex; align-items: center; justify-content: center;
  border: 3px dashed color-mix(in srgb, var(--ar-placeholder-color) 40%, transparent);
  border-radius: var(--_ar-radius-md);
  background: color-mix(in srgb, var(--ar-placeholder-color) 5%, transparent);
}
.ar-img-name {
  padding: 8px 12px;
  font: calc(var(--ar-text-base) * .5) / 1.2 var(--ar-font-mono);
  color: color-mix(in srgb, var(--ar-placeholder-color) 85%, transparent);
  text-align: center; text-transform: none; font-weight: normal;
  overflow-wrap: anywhere;
}
/* the alt, when there is one, is what the picture was meant to say: first and stronger; the file
   name under it is the secondary line */
.ar-img-alt { display: block; margin-bottom: 4px; font-family: var(--ar-font-sans); }
.ar-img-file { opacity: .75; }

/* With a caption, its look, in any slide. Its tokens (tokens.css), each with its default, set by
   a theme, the project's :root, a slide or the Img in its style:
     --ar-caption-size    the caption's size (--ar-text-small)
     --ar-caption-color   its colour (--ar-muted-color)
     --ar-caption-align   its alignment: center (the default), start or end
   The figure fills what its container leaves (flex: from its content's height, grown or shrunk
   to the room there is; a grid's cell stretches it), a column: the picture (the Img it holds:
   contain by default, fit="cover" fills it, cropped) takes the room the caption leaves, or, where
   its container has no height to give (a plain block), its own shape's; the caption as wide as
   the figure, where a layout aligns the picture in it too (grid). The figure's box at zero
   specificity, as an Img's: a class on it wins (.avatar { flex: none; width: 320px; height:
   320px }: the figure that size, the picture what the caption leaves of it); the rest (0,2,0)
   or more under .ar-slide. */
:where(.ar-slide .ar-img-figure) {
  flex: 1 1 auto; min-height: 0;
  display: flex; flex-direction: column;
  margin: 0;
}
.ar-slide .ar-img-figure > .ar-img { flex: 1 1 auto; min-height: 0; width: 100%; }
.ar-slide .ar-img-caption {
  flex: none; align-self: stretch;
  margin: .6em 0 0;
  font-size: var(--_ar-caption-size);
  line-height: 1.3;
  text-align: var(--_ar-caption-align);
  color: var(--_ar-caption-color);
}
.ar-slide .ar-img-caption > :last-child { margin-bottom: 0; }
</style>
