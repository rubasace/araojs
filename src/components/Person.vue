<!-- PROTOTYPE for issue #131 (design board, not merged): a picture, a name and a line, for a
     person, a company or an organisation (Person is the board's working name: decision 1).
       Person(file="people/ana.svg" name="Ana García" role="Staff engineer · Acme")
       Person(inline name="Luis Pardo" role="SRE")
       Person(logo file="logos/acme.svg" name="Acme" role="Venue partner")
       Person(file="people/ana.svg" alt="Ana García")
     The board (playground/src/decks/PersonBoard.vue) shows every open option side by side; what is
     marked "board switch" below exists only so that it can, and is not a proposal.
     Every part is optional: a picture with no name and no role is the picture alone (no variant
     of its own); a name with no picture, the name and its initials.
     Its props:
       file, src  the picture, as an Img's (file in the images folder, or any URL); none, or one
                  that does not load: the fallback (below) in its place, never a hole
       name       who it is: the first line, and the initials of the fallback (none: no line, and
                  the fallback a neutral silhouette, having no letters to draw)
       role       what they do, under the name, small and muted
       alt        what the picture says to a screen reader, where no name does: who it is
                  (a picture alone); alt="" says it is decoration (read past). Without it, the
                  name is said; with neither, the picture is decoration too, and in development
                  the lint warns ("[arao] picture: …", core/lint.ts: data-ar-unnamed, below)
       inline     the text beside the picture instead of under it (stacked: the default)
       logo       a company or an organisation (decision 1b): its picture a logo, whole (contained,
                  not cropped) in a rounded tile on the fallback's tint, and its initials in that
                  tile, not a circle
       tone       the fallback's colour, one of the palette's six (neutral by default)
       initials   the fallback's letters, where the name's first and last words do not give them
                  (Acme Inc.: initials="A"; Cloud Native Guild: initials="CNG")
       company    board switch, option 2B: a third line of its own
       fallback   board switch, decision 4: none (a neutral silhouette, no initials), accent
                  (initials on the accent) or tone (initials in the tone, on its tint: the default)
     Its default slot: anything more under the role (a handle, a link, an icon), as the role's line.
     The rule its API follows: a closed option of one component is a prop (inline, logo); a class
     only for a modifier that works on any element; values are tokens (--ar-person-size, below).
     Its picture's accessible name: alt, else the name (so a name is read twice, once as the picture
     and once as the line: alt="" leaves the line alone), else none, decorative. It is the picture's
     box that carries it (role="img", aria-label), photo or fallback alike, so a photo that does not
     load still says who it is. A picture with neither name nor alt marks its root data-ar-unnamed,
     which the dev lint reads. -->
<template>
  <div class="ar-person" :class="{ 'ar-person-inline': inline, 'ar-person-logo': logo }" :data-ar-unnamed="unnamed ? '' : undefined">
    <div class="ar-person-box">
      <span
        class="ar-person-picture"
        :class="[`ar-person-fallback-${look}`, `ar-person-${hue}`]"
        :role="label ? 'img' : undefined"
        :aria-label="label || undefined"
        :aria-hidden="label ? undefined : 'true'"
      >
        <span class="ar-person-initials" :class="{ 'ar-person-initials-long': letters.length > 2 }" aria-hidden="true">{{ look === 'none' ? '' : letters }}</span>
        <Img v-if="file || src" :file="file" :src="src" :fit="logo ? 'contain' : 'cover'" alt="" />
      </span>
      <span class="ar-person-text" v-if="name || role || company || $slots.default">
        <span class="ar-person-name" v-if="name">{{ name }}</span>
        <span class="ar-person-role" v-if="role">{{ role }}</span>
        <span class="ar-person-company" v-if="company">{{ company }}</span>
        <span class="ar-person-more" v-if="$slots.default"><slot /></span>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type PropType } from 'vue'
import Img from './Img.vue'
import { TONES, type Tone } from './tone'

defineOptions({ name: 'Person' })

const props = defineProps({
  file: String,
  src: String,
  name: String,
  role: String,
  alt: { type: String, default: undefined },
  inline: Boolean,
  logo: Boolean,
  tone: { type: String as PropType<Tone>, default: 'neutral' },
  initials: String,
  // board switches (not a proposal: see the comment above)
  company: String,
  fallback: { type: String as PropType<'none' | 'accent' | 'tone'>, default: 'tone' },
})

const hue = computed(() => (TONES.includes(props.tone) ? props.tone : 'neutral'))
// no name and no initials given: no letters to draw, so the silhouette
const look = computed(() => (!letters.value ? 'none' : ['none', 'accent', 'tone'].includes(props.fallback) ? props.fallback : 'tone'))
// the first letter of the first word and of the last one ("Ana de la Fuente": AF); one word, its
// first letter. A letter is a grapheme (an accented capital, a letter of any script)
const initials = computed(() => {
  const words = (props.name ?? '').trim().split(/\s+/).filter(Boolean)
  const first = (w: string) => Array.from(w)[0] ?? ''
  if (!words.length) return ''
  const letters = words.length === 1 ? first(words[0]) : first(words[0]) + first(words[words.length - 1])
  return letters.toLocaleUpperCase()
})
const letters = computed(() => props.initials?.trim() || initials.value)
// what the picture says: alt (alt="" too: decoration, said so), else the name, else nothing; and
// whether nothing was said about it at all (the lint's: a face that names no one by accident)
const label = computed(() => (props.alt !== undefined ? props.alt : props.name ?? '').trim())
const unnamed = computed(() => !props.name?.trim() && props.alt === undefined)
</script>

<style>
/* Its tokens (prototype: declared here; the real one would declare them in tokens.css):
     --ar-person-size          the picture's side (3.5em: of the text around it)
     --ar-person-radius        its corners (--ar-radius-pill: round; a theme that squares its pills,
                               terminal, squares it too)
     --ar-person-gap           between the picture and the text (--ar-gap-sm)
     --ar-person-name-size     the name (1em) and -name-weight (700), in the heading font
     --ar-person-role-size     the role and what follows it (--ar-text-small)
     --ar-person-role-color    their colour (--ar-muted-color)
   The root is a block, as wide as what holds it, which a layout places (a grid's block, a side of
   split); its box is as wide as its content, placed by the text alignment around it, as a Quote's.
   Stacked by default: the picture above the text, all of it centred. */
.ar-slide .ar-person {
  --_ar-person-size: var(--ar-person-size, 3.5em);
  --_ar-person-radius: var(--ar-person-radius, var(--ar-radius-pill));
  --_ar-person-gap: var(--ar-person-gap, var(--ar-gap-sm));
  --_ar-person-name-size: var(--ar-person-name-size, 1em);
  --_ar-person-name-weight: var(--ar-person-name-weight, 700);
  --_ar-person-role-size: var(--ar-person-role-size, var(--ar-text-small));
  --_ar-person-role-color: var(--ar-person-role-color, var(--ar-muted-color));
  margin: 0;
}
.ar-slide .ar-person-box {
  display: inline-flex; flex-direction: column; align-items: center; vertical-align: top;
  gap: var(--_ar-person-gap);
  max-width: 100%; box-sizing: border-box;
  text-align: center;
}
/* inline: the picture beside the text */
.ar-slide .ar-person-inline > .ar-person-box { flex-direction: row; text-align: start; }

/* the picture: a square of its size, its corners its radius; under the photo, its fallback (the
   initials, or the silhouette), which shows where there is no photo or it does not load (the
   Img's missing box is not drawn here: the fallback is) */
.ar-slide .ar-person-picture {
  position: relative; flex: none;
  display: grid; place-items: center;
  width: var(--_ar-person-size); height: var(--_ar-person-size);
  border-radius: var(--_ar-person-radius); overflow: hidden;
}
.ar-slide .ar-person-picture > .ar-img { position: absolute; inset: 0; width: 100%; height: 100%; }
.ar-slide .ar-person-picture > .ar-img-missing { display: none; }
.ar-slide .ar-person-initials {
  font-family: var(--ar-font-heading, var(--ar-font-sans));
  font-size: calc(var(--_ar-person-size) * .36); font-weight: 700; line-height: 1;
  letter-spacing: .02em; text-transform: none; white-space: nowrap;
}
/* the fallbacks (decision 4) */
.ar-slide .ar-person-picture { --_ar-person-tone: var(--_ar-neutral-color); --_ar-person-tint: var(--_ar-neutral-tint); }
.ar-slide .ar-person-accent { --_ar-person-tone: var(--ar-accent-color); --_ar-person-tint: var(--_ar-accent-tint); }
.ar-slide .ar-person-info { --_ar-person-tone: var(--ar-info-color); --_ar-person-tint: var(--_ar-info-tint); }
.ar-slide .ar-person-success { --_ar-person-tone: var(--ar-success-color); --_ar-person-tint: var(--_ar-success-tint); }
.ar-slide .ar-person-warning { --_ar-person-tone: var(--ar-warning-color); --_ar-person-tint: var(--_ar-warning-tint); }
.ar-slide .ar-person-danger { --_ar-person-tone: var(--ar-danger-color); --_ar-person-tint: var(--_ar-danger-tint); }
/* tone: its initials in the tone, on its tint */
.ar-slide .ar-person-fallback-tone { background: var(--_ar-person-tint); color: var(--_ar-person-tone); }
/* accent: its initials on the accent, black or white, whichever reads better on it (a solid
   badge's: Badge.vue) */
.ar-slide .ar-person-fallback-accent { color: var(--ar-accent-color); background: currentColor; }
.ar-slide .ar-person-fallback-accent > .ar-person-initials { color: var(--ar-accent-color); -webkit-text-fill-color: var(--_ar-foreground-auto); }
@supports not (color: color(from currentColor srgb-linear r g b / 1)) {
  .ar-slide .ar-person-fallback-accent > .ar-person-initials { -webkit-text-fill-color: var(--ar-accent-foreground); }
}
/* none: a neutral silhouette, no initials (a mask: no svg, which a grid would size as its
   block's icon) */
.ar-slide .ar-person-fallback-none { background: var(--_ar-neutral-tint); color: var(--_ar-neutral-color); }
.ar-slide .ar-person-fallback-none > .ar-person-initials {
  position: absolute; inset: 0;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='40' r='17'/%3E%3Cpath d='M18 100c0-20 14-33 32-33s32 13 32 33z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
}
/* a photo shown: nothing of the fallback around it */
.ar-slide .ar-person-picture:has(> .ar-img:not(.ar-img-missing)) { background: none; }
.ar-slide .ar-person-picture:has(> .ar-img:not(.ar-img-missing)) > .ar-person-initials { visibility: hidden; }

/* logo: a company's or an organisation's picture. A rounded tile (the middle radius step, an Img
   rounded's: never a capsule, even in a theme of round corners, and square in one that squares
   them), as tall as a face and half as wide again
   (3:2: most logos are wider than tall, and a wordmark in a square is a line of small print), the
   logo whole inside it, a margin around it, on the fallback's tint, which stays behind a logo
   too: a row of logos and initials is a row of the same tiles, and a logo with its own
   background (a JPEG) reads as a tile in a tile */
.ar-slide .ar-person-logo .ar-person-picture { width: calc(var(--_ar-person-size) * 1.5); border-radius: var(--_ar-radius-md); }
.ar-slide .ar-person-logo .ar-person-picture > .ar-img { inset: 14% 10%; width: 80%; height: 72%; }
.ar-slide .ar-person-logo .ar-person-picture:has(> .ar-img:not(.ar-img-missing)) { background: var(--_ar-person-tint); }
/* three letters or more (initials="CNG"): smaller, to stay inside */
.ar-slide .ar-person-initials-long { font-size: calc(var(--_ar-person-size) * .26); }

/* the text: the name, then the role and what follows it, small and muted */
.ar-slide .ar-person-text { display: flex; flex-direction: column; gap: .15em; min-width: 0; }
.ar-slide .ar-person-name {
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--_ar-person-name-size); font-weight: var(--_ar-person-name-weight);
  line-height: 1.2;
}
.ar-slide :is(.ar-person-role, .ar-person-company, .ar-person-more) {
  font-size: var(--_ar-person-role-size); line-height: 1.3;
  color: var(--_ar-person-role-color);
}
.ar-slide .ar-person-more > :is(p, ul, ol):last-child { margin-bottom: 0; }
</style>
