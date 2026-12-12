<!-- A picture with its caption under it: the picture as big as the space it is in allows, whole
     and undistorted, the caption small and centred under it. A block, in any layout; one picture
     that is the slide is a slide with a Caption in it (under its title, it fills the rest):
       Slide
         h2 The city at night
         Caption(file="city.jpg" alt="The city at night, from the hill") Taken from the hill, 2026
     Its props are an Img's (Img.vue: file or src, alt, fit, position, opacity, blur, rounded),
     passed to the Img it holds; its default slot is the caption (none: the picture alone). A figure:
     the picture, then the caption as its figcaption. It fills the space its container gives it
     (the body under the title, a side of split, a zone: they lay their content out in a column),
     the picture taking what the caption leaves; in a plain block, the picture is as tall as its
     shape makes it. Its classes and its style go on the figure. The same on any slide. -->
<template>
  <figure class="ar-caption">
    <Img v-bind="props" />
    <figcaption class="ar-caption-text" v-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<script setup lang="ts">
import Img from './Img.vue'
import { imgProps } from './img-props'

defineOptions({ name: 'Caption' })

const props = defineProps(imgProps)
</script>

<style>
/* Its look, in any slide. Its tokens (tokens.css), each with its default, set by a theme, the
   project's :root, a slide or the Caption in its style:
     --ar-caption-size    the caption's size (--ar-text-small)
     --ar-caption-color   its colour (--ar-muted-color)
     --ar-caption-align   its alignment: center (the default), start or end
   The figure fills what its container leaves (flex: from its content's height, grown or shrunk
   to the room there is), a column: the picture (an Img: contain by default, fit="cover" fills
   it, cropped) takes the room the caption leaves, or, where its container has no height to give
   (a .stack), its own shape's. (0,2,0) under .ar-slide. */
.ar-slide .ar-caption {
  flex: 1 1 auto; min-height: 0;
  display: flex; flex-direction: column;
  margin: 0;
}
.ar-slide .ar-caption > .ar-img { flex: 1 1 auto; min-height: 0; width: 100%; }
.ar-slide .ar-caption-text {
  flex: none;
  margin: .6em 0 0;
  font-size: var(--_ar-caption-size);
  line-height: 1.3;
  text-align: var(--_ar-caption-align);
  color: var(--_ar-caption-color);
}
.ar-slide .ar-caption-text > :last-child { margin-bottom: 0; }
</style>
