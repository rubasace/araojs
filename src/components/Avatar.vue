<!-- A picture, a name and a line, for a person, a company or an organisation (issue #131): a
     speaker, a team, a row of partners, a quote's author, a contact.
       Avatar(file="people/ana.svg" name="Ana García" role="Staff engineer · Acme")
       Avatar(inline name="Luis Pardo" role="Site reliability") luis@acme.dev
       Avatar(logo file="logos/acme.svg" name="Acme" role="Venue partner")
       Avatar(file="people/ana.svg" alt="Ana García")
     Every part is optional: a picture with no name and no role is the picture alone (no variant
     of its own); a name with no picture, the name and its initials.
     Its props:
       file, src  the picture, as an Img's (file in the images folder, or any URL); none, or one
                  that does not load: its initials in its place, never a hole
       name       who it is: the first line, and the initials (none: no line, and a silhouette in
                  the initials' place, having no letters to draw). Always drawn: no prop hides it
       role       what they do, under the name, small and muted
       alt        a picture alone (no name): who it is, said to a screen reader; alt="" says it
                  is decoration (read past). With neither name nor alt, the picture is decoration
                  too, and in development the lint warns ("[arao] picture: …", core/lint.ts:
                  data-ar-unnamed, below). With a name, alt is not read: the name says it
       inline     the text beside the picture instead of under it (stacked: the default)
       logo       a company or an organisation: its picture a logo, whole (contained, not cropped)
                  in a rounded tile on the tone's tint, and its initials in that tile, not a circle
       tone       the initials' colour, one of the palette's six (neutral by default): the letters
                  in it, on its tint
       initials   the letters, where the name's first and last words do not give them (Acme Inc.:
                  initials="A"; Cloud Native Guild: initials="CNG")
     Its default slot: anything more under the role (a handle, a link, an email, a bio), as the
     role's line. A Quote's author template takes an Avatar (Quote.vue).
     The rule its API follows: a closed option of one component is a prop (inline, logo); a class
     only for a modifier that works on any element; values are tokens (--ar-avatar-size, below).
     Its picture's accessible name, as for any picture beside text that says the same: with a
     name, drawn beside it, none (the picture is decoration, aria-hidden, so a screen reader reads
     the name once, as text, not twice); with no name (a picture alone), alt, which the picture's
     box carries (role="img", aria-label), photo or initials alike, so a photo that does not load
     still says who it is; with neither, none, decoration. A picture with neither name nor alt marks
     its root data-ar-unnamed, which the dev lint reads. -->
<template>
  <div class="ar-avatar" :class="{ 'ar-avatar-inline': inline, 'ar-avatar-logo': logo }" :data-ar-unnamed="unnamed ? '' : undefined">
    <div class="ar-avatar-box">
      <span
        class="ar-avatar-picture"
        :class="[`ar-avatar-${hue}`, { 'ar-avatar-silhouette': !letters }]"
        :role="label ? 'img' : undefined"
        :aria-label="label || undefined"
        :aria-hidden="label ? undefined : 'true'"
      >
        <span class="ar-avatar-initials" :class="{ 'ar-avatar-initials-long': letters.length > 2 }" aria-hidden="true">{{ letters }}</span>
        <Img v-if="file || src" :file="file" :src="src" :fit="logo ? 'contain' : 'cover'" alt="" />
      </span>
      <span class="ar-avatar-text" v-if="shown || role || $slots.default">
        <span class="ar-avatar-name" v-if="shown">{{ shown }}</span>
        <span class="ar-avatar-role" v-if="role">{{ role }}</span>
        <span class="ar-avatar-more" v-if="$slots.default"><slot /></span>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type PropType } from 'vue'
import Img from './Img.vue'
import { TONES, type Tone } from './tone'

defineOptions({ name: 'Avatar' })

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
})

const hue = computed(() => (TONES.includes(props.tone) ? props.tone : 'neutral'))
// the first letter of the first word and of the last one ("Ana de la Fuente": AF); one word, its
// first letter. A letter is a grapheme (an accented capital, a letter of any script)
const initials = computed(() => {
  const words = (props.name ?? '').trim().split(/\s+/).filter(Boolean)
  const first = (w: string) => Array.from(w)[0] ?? ''
  if (!words.length) return ''
  const letters = words.length === 1 ? first(words[0]) : first(words[0]) + first(words[words.length - 1])
  return letters.toLocaleUpperCase()
})
// no name and no initials given: no letters, so the silhouette
const letters = computed(() => props.initials?.trim() || initials.value)
// the name as drawn; what the picture says: with a name drawn, nothing (it is decoration: the name
// says it, as text); alone, its alt (alt="" too: decoration, said so); and whether nothing was
// said about it at all (the lint's: a face that names no one by accident)
const shown = computed(() => props.name?.trim() ?? '')
const label = computed(() => (shown.value ? '' : (props.alt ?? '').trim()))
const unnamed = computed(() => !shown.value && props.alt === undefined)
</script>

<style>
/* Its tokens (declared here, as the component is not yet in tokens.css):
     --ar-avatar-size          the picture's side (3.5em: of the text around it)
     --ar-avatar-radius        its corners (--ar-radius-pill: round; a theme that squares its pills,
                               terminal, squares it too)
     --ar-avatar-gap           between the picture and the text (--ar-gap-sm)
     --ar-avatar-name-size     the name (1em) and -name-weight (700), in the heading font
     --ar-avatar-role-size     the role and what follows it (--ar-text-small)
     --ar-avatar-role-color    their colour (--ar-muted-color)
   The root is a block, as wide as what holds it, which a layout places (a grid's block, a side of
   split); its box is as wide as its content, placed by the text alignment around it, as a Quote's.
   Stacked by default: the picture above the text, all of it centred. */
.ar-slide .ar-avatar {
  --_ar-avatar-size: var(--ar-avatar-size, 3.5em);
  --_ar-avatar-radius: var(--ar-avatar-radius, var(--ar-radius-pill));
  --_ar-avatar-gap: var(--ar-avatar-gap, var(--ar-gap-sm));
  --_ar-avatar-name-size: var(--ar-avatar-name-size, 1em);
  --_ar-avatar-name-weight: var(--ar-avatar-name-weight, 700);
  --_ar-avatar-role-size: var(--ar-avatar-role-size, var(--ar-text-small));
  --_ar-avatar-role-color: var(--ar-avatar-role-color, var(--ar-muted-color));
  margin: 0;
}
.ar-slide .ar-avatar-box {
  display: inline-flex; flex-direction: column; align-items: center; vertical-align: top;
  gap: var(--_ar-avatar-gap);
  max-width: 100%; box-sizing: border-box;
  text-align: center;
}
/* inline: the picture beside the text */
.ar-slide .ar-avatar-inline > .ar-avatar-box { flex-direction: row; text-align: start; }

/* the picture: a square of its size, its corners its radius; under the photo, its initials (or
   the silhouette), which show where there is no photo or it does not load (the Img's missing box
   is not drawn here: the initials are) */
.ar-slide .ar-avatar-picture {
  position: relative; flex: none;
  display: grid; place-items: center;
  width: var(--_ar-avatar-size); height: var(--_ar-avatar-size);
  border-radius: var(--_ar-avatar-radius); overflow: hidden;
}
.ar-slide .ar-avatar-picture > .ar-img { position: absolute; inset: 0; width: 100%; height: 100%; }
.ar-slide .ar-avatar-picture > .ar-img-missing { display: none; }
.ar-slide .ar-avatar-initials {
  font-family: var(--ar-font-heading, var(--ar-font-sans));
  font-size: calc(var(--_ar-avatar-size) * .36); font-weight: 700; line-height: 1;
  letter-spacing: .02em; text-transform: none; white-space: nowrap;
}
/* three letters or more (initials="CNG"): smaller, to stay inside */
.ar-slide .ar-avatar-initials-long { font-size: calc(var(--_ar-avatar-size) * .26); }
/* the tone: the initials in it, on its tint (neutral by default) */
.ar-slide .ar-avatar-picture {
  --_ar-avatar-tone: var(--_ar-neutral-color); --_ar-avatar-tint: var(--_ar-neutral-tint);
  background: var(--_ar-avatar-tint); color: var(--_ar-avatar-tone);
}
.ar-slide .ar-avatar-accent { --_ar-avatar-tone: var(--ar-accent-color); --_ar-avatar-tint: var(--_ar-accent-tint); }
.ar-slide .ar-avatar-info { --_ar-avatar-tone: var(--ar-info-color); --_ar-avatar-tint: var(--_ar-info-tint); }
.ar-slide .ar-avatar-success { --_ar-avatar-tone: var(--ar-success-color); --_ar-avatar-tint: var(--_ar-success-tint); }
.ar-slide .ar-avatar-warning { --_ar-avatar-tone: var(--ar-warning-color); --_ar-avatar-tint: var(--_ar-warning-tint); }
.ar-slide .ar-avatar-danger { --_ar-avatar-tone: var(--ar-danger-color); --_ar-avatar-tint: var(--_ar-danger-tint); }
/* no letters to draw: a silhouette in the tone (a mask: no svg, which a grid would size as its
   block's icon) */
.ar-slide .ar-avatar-silhouette > .ar-avatar-initials {
  position: absolute; inset: 0;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='40' r='17'/%3E%3Cpath d='M18 100c0-20 14-33 32-33s32 13 32 33z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
}
/* a photo shown: nothing of the initials around it */
.ar-slide .ar-avatar-picture:has(> .ar-img:not(.ar-img-missing)) { background: none; }
.ar-slide .ar-avatar-picture:has(> .ar-img:not(.ar-img-missing)) > .ar-avatar-initials { visibility: hidden; }

/* logo: a company's or an organisation's picture. A rounded tile (the middle radius step, an Img
   rounded's: never a capsule, even in a theme of round corners, and square in one that squares
   them), as tall as a face and half as wide again (3:2: most logos are wider than tall, and a
   wordmark in a square is a line of small print), the logo whole inside it, a margin around it,
   on the tone's tint, which stays behind a logo too: a row of logos and initials is a row of the
   same tiles, and a logo with its own background (a JPEG) reads as a tile in a tile. A dark logo
   on a dark theme is the author's to avoid (a theme, or a logo that reads on it) */
.ar-slide .ar-avatar-logo .ar-avatar-picture { width: calc(var(--_ar-avatar-size) * 1.5); border-radius: var(--_ar-radius-md); }
.ar-slide .ar-avatar-logo .ar-avatar-picture > .ar-img { inset: 14% 10%; width: 80%; height: 72%; }
.ar-slide .ar-avatar-logo .ar-avatar-picture:has(> .ar-img:not(.ar-img-missing)) { background: var(--_ar-avatar-tint); }

/* the text: the name, then the role and what follows it, small and muted */
.ar-slide .ar-avatar-text { display: flex; flex-direction: column; gap: .15em; min-width: 0; }
.ar-slide .ar-avatar-name {
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--_ar-avatar-name-size); font-weight: var(--_ar-avatar-name-weight);
  line-height: 1.2;
}
.ar-slide :is(.ar-avatar-role, .ar-avatar-more) {
  font-size: var(--_ar-avatar-role-size); line-height: 1.3;
  color: var(--_ar-avatar-role-color);
}
.ar-slide .ar-avatar-more > :is(p, ul, ol):last-child { margin-bottom: 0; }
</style>
