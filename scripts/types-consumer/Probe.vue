<!-- the globally registered components and directives are typed in templates -->
<template>
  <Deck :width="1920" :themes="themes">
    <Slide layout="image-right" align="center" :footer="false">
      <Background src="city.jpg" :opacity="0.4" fit="cover" />
      <p v-step="2">two</p>
      <div class="cols grow" style="--ar-cols: 2fr 1fr"><div /><div /></div>
      <Snippet file="App.java" :size="30" />
      <Img file="team.jpg" fit="cover" />
      <Icon name="lucide:rocket" />
      <Agenda />
      <!-- the current section forced, by its place or its title; the plain list -->
      <Agenda :current="2" />
      <Agenda current="How it works" />
      <Agenda :highlight="false" />
    </Slide>
    <!-- @vue-expect-error highlight is a boolean: bound, :highlight="false" -->
    <Agenda highlight="no" />
    <!-- @vue-expect-error current is a section's place or its title -->
    <Agenda :current="true" />
    <Agenda :current="false" />
    <!-- a key figure: its value a string or a number, its trend and good from their words -->
    <StatCard value="98.6%" label="Uptime" delta="+0.4 pt" class="rule-top" style="--ar-stat-delta-place: top-end">Status page</StatCard>
    <Stat :value="120" unit="ms" delta="−42 ms" good="down" trend="down" v-step="2" />
    <Stat value="31" :delta="12" class="text-lg" />
    <!-- @vue-expect-error trend is up, down, flat or none -->
    <Stat value="1" trend="sideways" />
    <!-- @vue-expect-error good is up, down or none -->
    <Stat value="1" good="higher" />
    <!-- @vue-expect-error value is required -->
    <Stat label="Uptime" />
    <!-- @vue-expect-error a StatCard's props are a Stat's: good is up, down or none -->
    <StatCard value="1" good="higher" />
    <!-- a StatCard takes a card's tone and look too -->
    <StatCard value="1" tone="success" look="outlined"><Badge pin="top-end">SLA met</Badge></StatCard>
    <!-- @vue-expect-error a StatCard's look is a card's: soft or outlined -->
    <StatCard value="1" look="solid" />
    <!-- a card: its tone and its look from their words; its modifiers classes on it -->
    <Card class="rule-start elevated">One block</Card>
    <Card tone="danger" look="outlined" v-step="2" />
    <!-- @vue-expect-error tone is one of the palette's six -->
    <Card tone="primary" />
    <!-- @vue-expect-error a card's look is soft or outlined -->
    <Card look="solid" />
    <!-- a badge: tone, look, a dot, pinned (alone, or at a place) -->
    <Badge>Beta</Badge>
    <Badge tone="success" look="solid" dot pin="bottom-end">Shipped</Badge>
    <Badge tone="info" look="outlined" :pin="true" />
    <!-- @vue-expect-error tone is one of the palette's six -->
    <Badge tone="green" />
    <!-- @vue-expect-error a badge's look is soft, solid or outlined -->
    <Badge look="ghost" />
    <!-- @vue-expect-error pin is a boolean or one of six places -->
    <Badge pin="center" />
    <!-- a table: its props its classes, its rows in its slot -->
    <Table compact num class="rule-start"><tbody><tr><td>EMEA</td><td>4.1</td></tr></tbody></Table>
    <!-- @vue-expect-error compact is a boolean: bound, :compact="false" -->
    <Table compact="yes" />
    <!-- a callout: its type from its words, its tone a name of the palette, a title, an icon of
         its own or none; content in its slot -->
    <Callout>Every service logs to stdout.</Callout>
    <Callout type="warning" title="Watch the quota" v-step="2">10k a day.</Callout>
    <Callout type="important" icon="lucide:rocket" />
    <Callout type="caution" icon="none" class="rule-start" />
    <Callout tone="success" icon="lucide:party-popper" title="Shipped" />
    <Callout type="tip" tone="important" />
    <!-- @vue-expect-error type is note, tip, important, warning or caution: danger is a tone -->
    <Callout type="danger" />
    <!-- @vue-expect-error tone is a name of the palette, not a colour: a class sets --ar-callout-color -->
    <Callout tone="#0b7285" />
    <!-- a timeline, a process: current a place (a number, or one written) or false; a direction
         and an item's state from their words; a process numbered from 4; advance a boolean -->
    <Timeline current="2" direction="horizontal">
      <TimelineItem label="Q1" state="done">Discovery</TimelineItem>
      <TimelineItem label="Q2" v-step="2">A private beta</TimelineItem>
    </Timeline>
    <Timeline :current="false" />
    <Timeline advance direction="horizontal" v-step-from="2" />
    <Process :advance="false" current="2" />
    <Process :current="2" start="4">
      <ProcessStep title="Build" state="current">The smallest fix</ProcessStep>
      <ProcessStep v-step="3" />
    </Process>
    <!-- @vue-expect-error direction is vertical or horizontal -->
    <Timeline direction="diagonal" />
    <!-- @vue-expect-error advance is a boolean: bound, :advance="false" -->
    <Process advance="yes" />
    <!-- @vue-expect-error current is a place or false, not true -->
    <Process :current="true" />
    <!-- @vue-expect-error an item's state is done, current or upcoming -->
    <TimelineItem state="later" />
    <!-- @vue-expect-error a step's state is done, current or upcoming -->
    <ProcessStep state="now" />
    <!-- @vue-expect-error a step's title is a string -->
    <ProcessStep :title="3" />
    <!-- options side by side; a quote, a statement, a picture and its caption -->
    <Compare marker="vs" :divider="false">
      <CompareOption><h3>Build</h3></CompareOption>
      <CompareOption v-step="2" style="--ar-compare-align: start"><StatCard value="1" /></CompareOption>
    </Compare>
    <!-- @vue-expect-error divider is a boolean: bound, :divider="false" -->
    <Compare divider="no" />
    <Quote author="Edsger W. Dijkstra" mark="«">Simplicity is prerequisite for reliability.</Quote>
    <Statement value="90 %">of our releases ship on a Friday</Statement>
    <Statement :value="3" />
    <!-- @vue-expect-error value is required -->
    <Statement />
    <!-- a picture, a name and a line: a person, a company (logo), a picture alone (alt); a Quote's
         author template holding one -->
    <Avatar file="city.jpg" name="Ana García" role="Staff engineer">@anagarcia</Avatar>
    <Avatar inline logo name="Acme Inc." initials="A" tone="info" />
    <Avatar src="https://example.com/ana.jpg" alt="Ana García" />
    <Quote>Simplicity is prerequisite for reliability.<template #author><Avatar inline name="Edsger W. Dijkstra" /></template></Quote>
    <!-- @vue-expect-error tone is one of the palette's six -->
    <Avatar name="Ana García" tone="violet" />
    <!-- @vue-expect-error inline is a boolean: bound, :inline="false" -->
    <Avatar inline="yes" />
    <Img file="city.jpg" alt="The city" fit="cover" caption="The city at night" />
    <Img file="city.jpg" alt="The city"><template #caption>The city <strong>at night</strong></template></Img>
    <!-- @vue-expect-error a caption is plain text: markup goes in the caption template -->
    <Img file="city.jpg" :caption="42" />
    <Frame kind="browser" url="https://example.com/docs" caption="The docs"><Img file="docs.png" alt="The docs" /></Frame>
    <Frame><template #url><strong>example.com</strong>/docs</template><template #caption>The <em>docs</em></template></Frame>
    <Frame kind="terminal" name="zsh" chrome="dark" fit><pre>npm run dev</pre></Frame>
    <Frame kind="watch" />
    <!-- @vue-expect-error kind is browser, window, terminal, phone, tablet, laptop, desktop or watch -->
    <Frame kind="tv" />
    <!-- @vue-expect-error chrome is light or dark -->
    <Frame chrome="blue" />
    <!-- @vue-expect-error fit is a boolean: bound, :fit="false" -->
    <Frame fit="yes" />
    <!-- a Frame's templates are url and caption (and its default slot, its screen) -->
    <Frame kind="phone"><Img file="app.png" alt="The app" /></Frame>
    <Frame>
      <!-- @vue-expect-error a Frame's templates are url and caption: address is none -->
      <template #address>example.com</template>
    </Frame>
    <Frame kind="window">
      <!-- @vue-expect-error a Frame's templates are url and caption: title is none (a window's title is name) -->
      <template #title>A title</template>
    </Frame>
    <!-- @vue-expect-error width is a number -->
    <Deck :width="'wide'" />
    <!-- @vue-expect-error layout is a name, not a number -->
    <Slide :layout="2" />
    <!-- a layout of the library's, and one of the project's (src/layouts/callout.css, written into
         src/arao-layouts.d.ts by the plugin) -->
    <Slide layout="cover" />
    <!-- an ARIA role and label on the slide's section: HTML attributes, passed through -->
    <Slide kind="cover" role="region" aria-label="The opening" />
    <!-- @vue-expect-error role is a string -->
    <Slide :role="1" />
    <Slide layout="full" />
    <Slide layout="callout" />
    <!-- @vue-expect-error layout is a layout's name, the library's or the project's -->
    <Slide layout="nope" />
    <!-- @vue-expect-error a layout's name is case-sensitive: Cover is none -->
    <Slide layout="Cover" />
    <!-- @vue-expect-error the start of a layout's name is none: image is neither image-left nor image-right -->
    <Slide layout="image" />
    <!-- its props, whatever its layout: align at one of nine points, footer shown or hidden, fit,
         and scale as any percentage, a number or one written -->
    <Slide align="bottom-start" :footer="false" fit scale="80" />
    <Slide layout="cover" align="center" footer :scale="120" />
    <!-- @vue-expect-error align is one of nine points: middle is none -->
    <Slide align="middle" />
    <!-- @vue-expect-error footer is a boolean: bound, :footer="false" -->
    <Slide footer="none" />
    <!-- @vue-expect-error scale is a percentage, a number -->
    <Slide scale="big" />
    <!-- its kind: cover, section or end, which gives it a layout when it names none, its
         parameters with it; a layout named changes only the look, and its parameters are that
         layout's -->
    <Slide kind="cover" layout-bar-color="gold" layout-title-size="120px" />
    <Slide kind="end" layout-bar-color="gold" />
    <Slide kind="section" layout-tone="navy" />
    <Slide kind="section" layout="split" layout-columns="2fr 1fr" />
    <!-- @vue-expect-error kind is cover, section or end -->
    <Slide kind="hero" />
    <!-- @vue-expect-error the project's section replaces the library's, parameters too: no layout-bg-color -->
    <Slide kind="section" layout-bg-color="navy" />
    <!-- @vue-expect-error a slide that names split takes split's parameters, not its kind's layout's -->
    <Slide kind="cover" layout="split" layout-bar-color="gold" />
    <!-- a layout's parameters are attributes prefixed layout-, written in kebab-case or camelCase:
         the library's (generated from its CSS), and the project's (src/arao-layouts.d.ts) -->
    <Slide layout="image-right" layout-columns="2fr 1fr" layout-footer-bg="black" align="center" />
    <Slide layout="cover" layout-title-size="120px" layout-bar-color="gold" />
    <Slide layout="cover" layoutTitleSize="120px" />
    <Slide layout="callout" layout-size="80px" layout-mark-color="red" layout-align="start" layout-weight=".5" />
    <Slide layout="grid" layout-columns="4" layout-max-columns="3" layout-icon-size="64px" layout-align="start" layout-text-size="1em" />
    <Slide layout="split" layout-divider="2px solid red" layout-gap="96px" />
    <!-- @vue-expect-error a parameter is written with its prefix: columns alone is no attribute -->
    <Slide layout="split" columns="2fr 1fr" />
    <!-- @vue-expect-error a parameter grid does not have -->
    <Slide layout="grid" layout-nope="none" />
    <!-- @vue-expect-error icon-size is grid's parameter, not split's -->
    <Slide layout="split" layout-icon-size="64px" />
    <Slide layout="section" layout-tone="navy" />
    <!-- @vue-expect-error columns is image-right's parameter, not cover's -->
    <Slide layout="cover" layout-columns="2fr 1fr" />
    <!-- @vue-expect-error the default layout takes none -->
    <Slide layout-columns="2fr 1fr" />
    <!-- @vue-expect-error the full layout takes none -->
    <Slide layout="full" layout-columns="2fr 1fr" />
    <!-- @vue-expect-error the project's section replaces the library's, parameters too: no layout-bg-color -->
    <Slide layout="section" layout-bg-color="navy" />
    <!-- @vue-expect-error a parameter's value is a string -->
    <Slide layout="cover" :layout-bar-color="1" />
    <!-- @vue-expect-error the project's callout aligns start or center -->
    <Slide layout="callout" layout-align="end" />
    <!-- @vue-expect-error the project's callout's weight is a number from 0 to 1, or none -->
    <Slide layout="callout" layout-weight="heavy" />
    <!-- the zones and #title, each given the step -->
    <Slide layout="image-left">
      <template #title="{ step }"><h2>{{ step.toFixed(0) }}</h2></template>
      <template #image="{ step }">{{ step.toFixed(0) }}</template>
    </Slide>
    <!-- a slide's named templates are its layout's zones: the library's (image-right: image), the
         project's (callout: author, its @zone, and source, which its CSS styles) -->
    <Slide layout="image-right"><template #image>picture</template></Slide>
    <Slide layout="callout"><template #author>Kent Beck</template><template #source>a talk</template></Slide>
    <Slide layout="split">
      <!-- @vue-expect-error image is image-right's zone, not split's -->
      <template #image>picture</template>
    </Slide>
    <Slide layout="split">
      <!-- @vue-expect-error split has no zone: its sides are its body's children -->
      <template #left>left</template>
    </Slide>
    <Slide>
      <!-- @vue-expect-error the default layout has no zone -->
      <template #left>left</template>
    </Slide>
    <Slide layout="section">
      <!-- @vue-expect-error author is callout's zone; the project's section has none -->
      <template #author>nobody</template>
    </Slide>
    <Slide kind="section">
      <!-- @vue-expect-error a section's layout is the project's section, which has no zone -->
      <template #author>nobody</template>
    </Slide>
    <Slide kind="section" layout="callout"><template #author>Kent Beck</template></Slide>
    <!-- a slide whose layout may be any of several takes the zones of any of them -->
    <Slide :layout="either(1)"><template #author>Kent Beck</template><template #image>picture</template></Slide>
    <Slide :layout="either(0)">
      <!-- @vue-expect-error left is no zone of callout's nor of image-left's -->
      <template #left>nobody</template>
    </Slide>
    <!-- a zone the project declares on a library layout (src/arao-zones.d.ts: image-right's caption) -->
    <Slide layout="image-right"><template #caption>a caption</template><template #image>picture</template></Slide>
    <!-- @vue-expect-error fit is 'cover' or 'contain' -->
    <Background fit="fill" />
    <!-- @vue-expect-error size is a number -->
    <Snippet :size="'big'" />
    <!-- @vue-expect-error fit is 'cover' or 'contain' -->
    <Img fit="fill" />
    <!-- @vue-expect-error an icon needs its name -->
    <Icon />
  </Deck>
</template>

<script setup lang="ts">
const themes = ['base'] as const
// a layout chosen from data: one of two
const either = (n: number): 'callout' | 'image-left' => (n ? 'callout' : 'image-left')
</script>
