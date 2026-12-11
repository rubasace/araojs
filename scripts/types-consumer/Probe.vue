<!-- the globally registered components and directives are typed in templates -->
<template>
  <Deck :width="1920" :themes="themes">
    <Slide layout="image-right" class="center no-footer">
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
    <!-- a key figure: its value a string or a number, its trend, good and place from their words -->
    <StatCard value="98.6%" label="Uptime" delta="+0.4 pt" class="rule-top" place="top-end">Status page</StatCard>
    <Stat :value="120" unit="ms" delta="−42 ms" good="down" trend="down" v-step="2" />
    <Stat value="31" :delta="12" class="text-lg" place="bottom-end" />
    <!-- @vue-expect-error trend is up, down, flat or none -->
    <Stat value="1" trend="sideways" />
    <!-- @vue-expect-error good is up, down or none -->
    <Stat value="1" good="higher" />
    <!-- @vue-expect-error place is below, top-end or bottom-end -->
    <Stat value="1" place="beside" />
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
    <!-- a callout: its type from its words, a title, an icon of its own or none; content in its slot -->
    <Callout>Every service logs to stdout.</Callout>
    <Callout type="warning" title="Watch the quota" v-step="2">10k a day.</Callout>
    <Callout type="important" icon="lucide:rocket" />
    <Callout type="caution" icon="none" class="rule-start" />
    <!-- @vue-expect-error type is note, tip, important, warning or caution: key and danger are gone -->
    <Callout type="danger" />
    <!-- a timeline, a process: current a place (a number, or one written) or false; a direction
         and an item's state from their words; a process numbered from 4 -->
    <Timeline current="2" direction="horizontal">
      <TimelineItem label="Q1" state="done">Discovery</TimelineItem>
      <TimelineItem label="Q2" v-step="2">A private beta</TimelineItem>
    </Timeline>
    <Timeline :current="false" />
    <Process :current="2" start="4">
      <ProcessStep title="Build" state="current">The smallest fix</ProcessStep>
      <ProcessStep v-step="3" />
    </Process>
    <!-- @vue-expect-error direction is vertical or horizontal -->
    <Timeline direction="diagonal" />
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
    <Caption file="city.jpg" alt="The city" fit="cover">The city at night</Caption>
    <!-- @vue-expect-error a Caption's props are an Img's: fit is cover or contain -->
    <Caption file="city.jpg" fit="fill" />
    <!-- @vue-expect-error width is a number -->
    <Deck :width="'wide'" />
    <!-- @vue-expect-error layout is a name, not a number -->
    <Slide :layout="2" />
    <!-- a layout of the library's, and one of the project's (src/layouts/callout.css, written into
         src/arao-layouts.d.ts by the plugin) -->
    <Slide layout="cover" />
    <Slide layout="callout" />
    <!-- @vue-expect-error layout is a layout's name, the library's or the project's -->
    <Slide layout="nope" />
    <!-- a layout's parameters are attributes, written in kebab-case or camelCase: the library's
         (generated from its CSS), and the project's (src/arao-layouts.d.ts) -->
    <Slide layout="image-right" columns="2fr 1fr" footer-bg="black" class="center" />
    <Slide layout="cover" title-size="120px" bar="gold" />
    <Slide layout="cover" titleSize="120px" />
    <Slide layout="callout" size="80px" mark-color="red" align="start" />
    <Slide layout="overlay" position="top-right" scrim=".4" color="#fff" />
    <Slide layout="grid" columns="4" max-columns="3" icon-size="64px" cards="none" align="start" text-size="1em" />
    <Slide layout="split" divider="2px solid red" gap="96px" />
    <Slide layout="quote" mark="'«'" mark-color="red" />
    <Slide layout="caption" caption-size="24px" captionAlign="start" />
    <!-- compare: its options are the body's children; its parameters, look one of two -->
    <Slide layout="compare" look="panels" marker="'vs'" accent-fg="white" backdrop="transparent">
      <h2>Build or buy</h2>
      <div><h3>Build</h3><ul class="pros" aria-label="Pros"><li>Fits</li></ul></div>
      <Card v-step="2" tone="accent"><Badge tone="accent" pin>Recommended</Badge><h3>Buy</h3></Card>
    </Slide>
    <!-- @vue-expect-error compare's look is columns or panels -->
    <Slide layout="compare" look="cards" />
    <!-- @vue-expect-error marker is compare's parameter, not split's -->
    <Slide layout="split" marker="'vs'" />
    <!-- @vue-expect-error agenda is no layout any more: a Slide with an Agenda in it -->
    <Slide layout="agenda" />
    <!-- @vue-expect-error icon-size is grid's parameter, not split's -->
    <Slide layout="split" icon-size="64px" />
    <Slide layout="section" tone="navy" />
    <!-- @vue-expect-error columns is image-right's parameter, not cover's -->
    <Slide layout="cover" columns="2fr 1fr" />
    <!-- @vue-expect-error the default layout takes none -->
    <Slide columns="2fr 1fr" />
    <!-- @vue-expect-error the project's section replaces the library's, parameters too: no bg -->
    <Slide layout="section" bg="navy" />
    <!-- @vue-expect-error a parameter's value is a string -->
    <Slide layout="cover" :bar="1" />
    <!-- @vue-expect-error position is one of the nine places its doc block lists -->
    <Slide layout="overlay" position="end start" />
    <!-- @vue-expect-error the project's callout aligns start or center -->
    <Slide layout="callout" align="end" />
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
