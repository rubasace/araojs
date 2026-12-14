# Images and backgrounds

Pictures are named from the images folder (`src/images`, subfolders allowed, case-sensitive),
never imported: `Img(file="team.jpg")` in a slide, `Background(src="team.jpg")` behind it. Every
prop: [Img](../reference/components.md#img) and [Background](../reference/components.md#background).

## Pictures: Img

Behaviour and gotchas:
- **No size of its own.** It fills the box its container gives it (the space under the title, a
  side of `split`, a column of `.cols`, a zone) and fits the picture inside. In a plain block it is as wide as
  the block and as tall as the picture's shape. For a fixed size, give it a class with width and
  height (or one of them and the other `auto`): `.avatar { flex: none; width: 320px; height: 320px; }`.
- **A caption** under the picture, small and centred: `caption="Taken from the hill"` (plain text),
  or the `#caption` template when it needs markup (bold, a link, an icon), which wins over the
  prop. The `Img` is then a `figure` in the same box, the picture taking what the caption leaves;
  a class on it sizes the figure ([Its caption](../reference/components.md#its-caption)).
- A missing file (or a URL that fails) shows a dashed box with the file name (and the alt, if
  any), and one grouped warning in development.
- Every picture of the folder is fetched when the deck opens (all slides are in the page).
  Text, code, CSS and SVG stay sharp at any screen size (the canvas is scaled with a transform and
  re-rasterised), but photos are upscaled with it: for a 4K screen give a picture about twice its
  size in canvas px (a full-slide background ≈ 3840 px wide). Prefer WebP/AVIF/JPEG to keep the
  download small.
- Only `png`, `jpg`, `jpeg`, `gif`, `webp`, `avif`, `svg` are taken from the folder.

```pug
.cols.grow
  Img(file="demo/landscape.svg")
  Img(file="demo/landscape.svg" fit="cover" rounded)
  .stack.center
    Img.avatar(file="demo/city.svg" fit="cover" rounded="full")
```

(`.cols.grow`: columns filling the rest of the slide, so each `Img` has a box; `.stack.center`
centres the sized avatar in its column: [utility classes](../reference/components.md#utility-classes).)

## Backgrounds

A slide's background is a layer under its content, as big as the slide, that never catches the
pointer. Without anything of the slide's own, it shows the deck's background, if the deck has one
([The deck's background](#the-deck-s-background)), else the theme's default background, if the
theme sets one (`--ar-slide-bg-*`, [Theme tokens](../reference/theme-tokens.md#background-motion-addons)).

### A picture, a video, anything: Background

`Background`, anywhere inside a `Slide` (first is clearest), draws behind all of the slide's
content, edge to edge, instead of the theme's default background:

```pug
Slide
  Background(src="demo/city.svg" opacity="0.25")
  h2 Built for the city
```

- `src` is a URL when it starts with a scheme or `/` (`https://…`, `data:…`, `/from-public.jpg`,
  served under Vite's `base`), else a file of the images folder, as `Img(file)`: one that is not
  there shows as a dashed box with its name, and warns.
- `opacity` (`0`..`1`, over the slide's colour), `blur` (px), `position` (what stays in view when
  cropped, as CSS `object-position`), `fit` (`cover`, the default, or `contain`).
- `tint`: a colour over the picture ([below](#a-tint-over-the-picture)).
- Without `src`, what is inside it is the background: a video, an `svg`, a `div` with a gradient.
  Each element of it covers the whole slide, stacked in order (a picture, then a veil over it);
  `fit` and `position` apply to its pictures and videos, `opacity` and `blur` to all of it (not
  to a `tint`, which has its own).
- Steps: `v-step` on it (`Background(v-step="2")`), on an element around it or inside it works as
  anywhere in the slide: the background fades in at that step.
- A class or a style on it goes on what it draws (`Background.dim(src="city.jpg")`), and the
  deck's scoped styles reach it. Several stack in order. Headings inside it are not the slide's
  title.

```pug
Slide
  Background
    Img(file="demo/landscape.svg" blur="6")
    .veil
  h2 A softened background

Slide
  Background
    video(src="/loop.mp4" autoplay muted loop)
  h2 A moving one
```

(`.veil` is a class of the deck, e.g.
`.veil { background: color-mix(in srgb, var(--ar-bg-color) 70%, transparent); }`.)

Text over a picture is any layout with a `Background` under it: nothing recolours the text, so
keep the picture faint (`opacity`, towards the slide's colour), soft (`blur`) or under a tint
(below), and put the text where the picture leaves room with the slide's `align`
([Text over a picture](slides-and-layouts.md#text-over-a-picture)):

```pug
Slide(align="bottom-start")
  Background(src="cies.svg" opacity="0.35" blur="2")
  h2 The Cíes islands
  p Where the talk was written, one summer.
```

### A tint over the picture

`tint` draws a colour over the picture (or over the content), to help the text on it stand out.
It is drawn above the picture, never blurred, and its strength is its own: `opacity` and `blur`
are the picture's alone. The text is never recoloured: `tint="bg"`, the theme's slide background,
is the colour the theme's text is made for, and how strong it is (`tint-opacity`) is yours to
pick. A busy picture under a light tint can still leave the text hard to read: look at the slide,
and raise the opacity, or move the tint under the text with `tint-from`, until it reads.

```pug
Slide
  Background(src="cies.svg" tint="bg" tint-opacity=".75")
  h2 The slide's colour over the whole picture

Slide
  Background(src="cies.svg" tint="bg" tint-opacity=".9" tint-from="top" tint-reach="60")
  h2 Strongest under the title, gone by 60 % of the slide

Slide.on-dark
  Background(src="cies.svg" tint="#0b1622" tint-opacity=".7" blur="3")
  h2 A dark tint, and the slide's text made light by the deck
```

(`.on-dark` is a class of the deck: `.on-dark { color: #f4f6f8; --ar-title-color: #fff; }`.)

- `tint`: any CSS colour (`"#000"`, `"var(--ar-accent-color)"`), `bg` (the slide background,
  `--ar-bg-color`), or alone, `Background(tint)`: the theme's tint colour (`--ar-background-tint-color`,
  the slide background unless the theme sets another).
- `tint-opacity`: `0`..`1`, how strong (`.5`).
- `tint-from`: `none`, the default, is flat, the whole slide alike. A side or a corner (`top`,
  `bottom`, `start`, `end`, `top-start`, `top-end`, `bottom-start`, `bottom-end`; `start` and
  `end` follow the writing direction where the `Background` is written) makes it a gradient,
  strongest there and fading away.
- `tint-reach`: how far the gradient goes from its side, a percentage of the slide (`85`).
- `tint-soft`: `0`..`1`, how soon it fades (`.6`): at `0` the full tint holds up to its reach and
  stops there; at `1` it fades from the edge on. The full tint holds up to `reach × (1 − soft)`,
  is at half halfway from there to `reach`, and is gone at `reach`.
- A tint alone, with no picture (`Background(tint="var(--ar-accent-color)" tint-from="top-end")`), is
  a glow over the slide's colour, which replaces the theme's default background like any `Background`.

Their defaults are tokens a theme can change (`--ar-background-tint-*`,
[Theme tokens](../reference/theme-tokens.md#background-motion-addons)).

### The deck's background

A `Background` written in the `Deck`, outside every `Slide`, is the deck's: every slide that
has no `Background` of its own draws it, as if it were written in each one. Every view has it:
the audience's and the presenter's (the slide and the next), the deck's cover in the list of
decks, and the export.

```pug
Deck
  Background(src="cies.svg" tint="bg" tint-opacity=".9" tint-from="start")
  Slide(kind="cover")
    h1 Over the deck's background
  Slide
    h2 This one too
  Slide
    Background(src="shapes.svg" opacity="0.15")
    h2 Not this one: it has its own
  Slide
    Background
    h2 Nor this one: an empty Background is none at all
```

- A slide with a `Background` of its own shows its own, and none of the deck's (they do not
  stack); an empty `Background` leaves the slide with no background at all, neither the deck's
  nor the theme's default.
- Several in the deck stack in the order they are written. Steps mean nothing there: `v-step` on
  one warns, as anywhere outside a slide.

### A colour or a gradient: CSS

A plain colour or a gradient needs no component: it is CSS on the slide, a `style` or a class of
the deck. The theme's default background, if it has one, is drawn over it, as over every slide's
colour; `--ar-slide-bg-image: none` leaves it out on that slide:

```pug
Slide(style="background: linear-gradient(135deg, #1d2b4a, #0f1115); color: #fff; --ar-slide-bg-image: none")
  h2 A gradient background

Slide.night
  h2 A class of the deck
```

```css
.night { background: #0f1115; color: #e8e8ea; --ar-title-color: #fff; }
```
