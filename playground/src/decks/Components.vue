<!-- The components showcase (/components): a short talk that presents Arao's visual components,
     family by family, each in a business or engineering slide. Playground only.
     Every showcase slide is written twice, with the same content: A, the way a deck is written
     with what Arao had before them (layouts, lists, a bare table, text), and B, with the
     components. The variant board (../board/VariantPanel.vue, beside the deck) switches A and B
     on the spot (one flag: each pair is `Slide(v-if="plain")` and `Slide(v-else)`, so the slide
     keeps its place) and picks each component's look where its PR left the default open; the
     choices are classes and attributes bound below (v.table, v.card, v.badge, v.stat, v.callout,
     v.process, v.compare, v.kicker). They are kept in this browser (../board/variants.js). -->
<template lang="pug">
Deck(:themes="['meridian', 'default', 'carbon', 'aurora', 'folio', 'terminal']")
  ProgressBar
  template(#footer="{ number, total }")
    span Arao · Components that look finished
    span {{ number }} / {{ total }}
  VariantPanel(:board="board" :decisions="decisions" :uses="uses")

  //- ---------------------------------------------------------------- opening
  Slide(layout="cover")
    p.kicker(v-if="!plain" :class="v.kicker") Arao 0.6 · Preview
    .bar(v-else)
    h1 Slides that look finished
    p.muted Seven component families for talks to business, tech leads and conferences
    Notes
      p The cover: layout cover, a p.kicker above the title (B) or the cover's .bar (A).

  Slide(layout="statement")
    h2 Same words. #[br]A finished look.
    p One component or one class per idea, in every theme
    Notes
      p Why: decks looked less finished than a template. Each family below is shown twice: A as written today, B with the component.

  Slide
    h2 Agenda
    Agenda
    Notes
      p Agenda lists the section slides; nothing new here, it frames the talk.

  //- ---------------------------------------------------------------- tables
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 1
    h1 Tables
    p Figures that read from the back row
    Notes
      p Tables: a plain table, styled by the theme; classes vary it.

  Slide(v-if="plain")
    h2 Revenue by region
    table
      thead
        tr
          th Region
          th(v-for="q in quarters" :key="q") {{ q }}
          th YoY
      tbody
        tr(v-for="r in revenue" :key="r.region")
          td {{ r.region }}
          td(v-for="(x, i) in r.q" :key="i") {{ x.toFixed(1) }}
          td {{ r.yoy }}
        tr
          td: strong Total
          td(v-for="(x, i) in totals" :key="i"): strong {{ x.toFixed(1) }}
          td: strong {{ totalYoy }}
    p.muted.text-sm Finance, audited close · € millions
    Notes
      p A: a bare table, the total as a last row, the source as a muted line.
  Slide(v-else)
    h2 Revenue by region
    table.num.highlight-5(:class="[v.table, { compact: v.compact }]")
      caption Finance, audited close · € millions
      thead
        tr
          th Region
          th(v-for="q in quarters" :key="q") {{ q }}
          th YoY
      tbody
        tr(v-for="r in revenue" :key="r.region")
          td {{ r.region }}
          td(v-for="(x, i) in r.q" :key="i") {{ x.toFixed(1) }}
          td {{ r.yoy }}
      tfoot
        tr
          td Total
          td(v-for="(x, i) in totals" :key="i") {{ x.toFixed(1) }}
          td {{ totalYoy }}
    Notes
      p B: table.num right-aligns every figure column, .highlight-5 marks Q4, tfoot sets the total, caption the source. Look: lined, striped, boxed or minimal, and .compact.

  Slide(v-if="plain")
    h2 Which vendor fits
    table
      thead
        tr
          th Requirement
          th(v-for="(name, i) in vendors" :key="name") {{ name }}{{ i === 0 ? ' (our pick)' : '' }}
      tbody
        tr(v-for="f in matrix" :key="f.name")
          td {{ f.name }}
          td(v-for="(m, i) in f.marks" :key="i") {{ markWords[m] }}
    Notes
      p A: the same matrix in words: Yes, No, Partly.
  Slide(v-else)
    h2 Which vendor fits
    table.highlight-2(:class="[v.table, { compact: v.compact }]")
      thead
        tr
          th Requirement
          th(v-for="(name, i) in vendors" :key="name")
            | {{ name }}{{ i === 0 ? " " : "" }}
            span.badge.accent(v-if="i === 0") Our pick
      tbody
        tr(v-for="f in matrix" :key="f.name")
          td {{ f.name }}
          td(v-for="(m, i) in f.marks" :key="i" :class="m")
            span.visually-hidden {{ markWords[m] }}
    Notes
      p B: td.yes, td.no and td.partial draw a check, a cross, a half circle; the words stay in a .visually-hidden span. .highlight-2 marks the pick, a span.badge.accent says it.

  //- ---------------------------------------------------------------- cards & badges
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 2
    h1 Cards & badges
    p One surface per idea
    Notes
      p Cards and badges: .card on any block, .badge on a few words.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Choose a plan
    div(v-for="p in plans" :key="p.name")
      h3 {{ p.name }}{{ p.recommended ? ' (recommended)' : '' }}
      p.muted(v-if="p.tag") {{ p.tag }}
      p
        strong {{ p.price }}
        |  {{ p.per }}
      ul
        li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p A: columns of text, the grid layout's recipe; "recommended" in the heading.
  Slide.middle(v-else)
    h2 Choose a plan
    .cols-3
      .card(v-for="p in plans" :key="p.name" :class="[v.card, { accent: p.recommended }]")
        span.badge.accent(v-if="p.recommended") Recommended
        span.badge(v-else :class="v.badge") {{ p.tag }}
        h3 {{ p.name }}
        .stack.gap-sm
          p.text-xl: strong {{ p.price }}
          p.muted.text-sm {{ p.per }}
        ul
          li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p B: a .card per plan in .cols-3; .card.accent is the one that stands out, a span.badge.accent over its heading says why, the others a plain span.badge. Card look: flat, outlined, elevated.

  Slide(v-if="plain" layout="grid")
    h2 Platform initiatives this half
    div(v-for="i in initiatives" :key="i.name")
      Icon(:name="i.icon")
      h3 {{ i.name }}
      p {{ i.what }} · {{ i.status }}
    Notes
      p A: the grid layout, the status at the end of the caption.
  Slide.middle(v-else)
    h2 Platform initiatives this half
    .cols-3
      .card(v-for="i in initiatives" :key="i.name" :class="v.card")
        .row
          Icon.accent(:name="i.icon" size="64")
          .grow
          span.badge(:class="v.badge") {{ i.status }}
        h3 {{ i.name }}
        p.muted {{ i.what }}
    Notes
      p B: cards with an icon and a status span.badge. Badge look: neutral, accent or outlined.

  //- ---------------------------------------------------------------- key figures
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 3
    h1 Key figures
    p The number first, then the story
    Notes
      p Stat: one key figure, its label, its change and a source.

  Slide(v-if="plain" layout="grid")
    h2 Q3 at a glance
    div(v-for="k in kpis" :key="k.label")
      h3 {{ k.value }}{{ k.unit ?? '' }}
      p {{ k.label }}: {{ k.delta }} {{ k.caption }}
    Notes
      p A: the grid layout, the figure as each block's heading.
  Slide.middle(v-else)
    h2 Q3 at a glance
    .cols-3
      Stat(v-for="k in kpis" :key="k.label" :class="v.stat" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p B: Stat(value unit label delta good), its caption the slot. The delta's sign gives the trend, good="down" makes a fall green. Look: plain, card, rule.

  Slide(v-if="plain")
    h2 Platform reliability
    h3 Last 30 days, against the 30 before
    ul
      li(v-for="k in reliability" :key="k.label") {{ k.label }}: {{ k.value }}{{ k.unit ?? '' }} ({{ k.delta }})
    Notes
      p A: a list, one figure a line.
  Slide.middle(v-else)
    h2 Platform reliability
    h3 Last 30 days, against the 30 before
    .cols-4(:class="{ 'text-sm': v.stat.includes('card') }")
      Stat(v-for="k in reliability" :key="k.label" :class="v.stat" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good")
    Notes
      p B: four Stats in .cols-4; latency and time to restore have good="down". Four cards take .text-sm.

  //- ---------------------------------------------------------------- callouts
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 4
    h1 Callouts
    p The one line to remember
    Notes
      p Callout: a boxed note, of type note, tip, key, warning or danger.

  Slide(v-if="plain")
    h2 Checkout outage, 14 March
    ul
      li(v-for="f in outage" :key="f") {{ f }}
    p(v-step="2")
      strong Takeaway:
      |  config changes ship through the same pipeline as code.
    Notes
      p A: the takeaway as a bold lead-in.
  Slide(v-else)
    h2 Checkout outage, 14 March
    ul
      li(v-for="f in outage" :key="f") {{ f }}
    Callout(type="key" title="Takeaway" :class="v.callout" v-step="2") Config changes ship through the same pipeline as code.
    Notes
      p B: Callout(type="key" title="Takeaway"), revealed at step 2. Look: rule, filled, outlined.

  Slide.middle(v-if="plain")
    h2 Before you move to API v2
    p
      strong Breaking change:
      |  v1 tokens stop working on 1&nbsp;March.
    p
      strong Start here:
      |  run the checker, it lists every call to change.
    Notes
      p A: two paragraphs with bold lead-ins.
  Slide.middle(v-else)
    h2 Before you move to API v2
    .cols-2.text-lg
      Callout(type="warning" title="Breaking change" :class="v.callout") v1 tokens stop working on 1&nbsp;March.
      Callout(type="tip" title="Start here" :class="v.callout") Run the checker: it lists every call to change.
    Notes
      p B: a warning and a tip side by side in .cols-2, one height. The icon and a hidden word say the type.

  Slide.center(v-if="plain")
    h2 The decision
    p.text-xl Billing moves to Postgres in Q3.
    Notes
      p A: one large line.
  Slide.center(v-else)
    h2 The decision
    Callout.text-xl(type="key" title="Decision" :class="v.callout") Billing moves to Postgres in Q3.
    Notes
      p B: one Callout alone in Slide.center, as wide as its text.

  //- ---------------------------------------------------------------- timelines & processes
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 5
    h1 Timelines & processes
    p Where we are, and what comes next
    Notes
      p ol.timeline and ol.process: a plain list drawn as a sequence.

  Slide(v-if="plain")
    h2 Migration roadmap
    ul
      li(v-for="m in roadmap" :key="m.when")
        strong {{ m.when }}
        |  {{ m.what }}{{ m.state === 'done' ? ' (done)' : m.state === 'current' ? ' (now)' : '' }}
    Notes
      p A: a list, the state in brackets.
  Slide.middle(v-else)
    h2 Migration roadmap
    ol.timeline.horizontal.text-lg
      li(v-for="m in roadmap" :key="m.when" :class="m.state" :aria-current="m.state === 'current' ? 'step' : undefined")
        strong {{ m.when }}
        | {{ m.what }}
    Notes
      p B: ol.timeline.horizontal; li.done and li.current mark where we are, the rest looks upcoming.

  Slide(v-if="plain")
    h2 How a change ships
    ol
      li(v-for="s in pipeline" :key="s.name")
        strong {{ s.name }}:
        |  {{ s.what }}
    Notes
      p A: a numbered list.
  Slide.middle(v-else)
    h2 How a change ships
    ol.process.text-lg(:class="v.process")
      li(v-for="s in pipeline" :key="s.name")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: ol.process, a column per step, numbered by the list. Look: circles, chevrons, connected.

  Slide(v-if="plain")
    h2 The outage, minute by minute
    ul
      li(v-for="t in minutes" :key="t.at")
        strong {{ t.at }}
        |  {{ t.what }}
    Notes
      p A: a list with bold times.
  Slide(v-else)
    h2 The outage, minute by minute
    ol.timeline.text-lg
      li(v-for="t in minutes" :key="t.at")
        time {{ t.at }}
        | {{ t.what }}
    Notes
      p B: a vertical ol.timeline, each item's time element its label.

  //- ---------------------------------------------------------------- comparisons
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 6
    h1 Comparisons
    p Two options, one decision
    Notes
      p The compare layout, and ul.pros / ul.cons.

  Slide(v-if="plain" layout="split")
    h2 Build or buy
    div
      h3 Build
      ul
        li(v-for="x in build.pros" :key="x") + {{ x }}
        li(v-for="x in build.cons" :key="x") − {{ x }}
    div(v-step="2")
      h3 Buy (recommended)
      ul
        li(v-for="x in buy.pros" :key="x") + {{ x }}
        li(v-for="x in buy.cons" :key="x") − {{ x }}
    Notes
      p A: split, plus and minus typed in the text.
  Slide.middle(v-else layout="compare" marker="'vs'" :look="v.compare")
    h2 Build or buy
    div
      h3 Build
      ul.pros(aria-label="Pros")
        li(v-for="x in build.pros" :key="x") {{ x }}
      ul.cons(aria-label="Cons")
        li(v-for="x in build.cons" :key="x") {{ x }}
    div.recommended(v-step="2")
      small Recommended
      h3 Buy
      ul.pros(aria-label="Pros")
        li(v-for="x in buy.pros" :key="x") {{ x }}
      ul.cons(aria-label="Cons")
        li(v-for="x in buy.cons" :key="x") {{ x }}
    Notes
      p B: Slide(layout="compare" marker="'vs'"), an option per div, .recommended with a small label; ul.pros and ul.cons. Look: panels or columns.

  Slide(v-if="plain" layout="split")
    h2 From one monolith to six services
    div
      h3 Today
      ul
        li(v-for="x in today" :key="x") {{ x }}
    div
      h3 Target
      ul
        li(v-for="x in target" :key="x") {{ x }}
    Notes
      p A: split, two headings, two lists.
  Slide.middle(v-else layout="compare" marker="'→'" :look="v.compare")
    h2 From one monolith to six services
    div
      small Today
      h3 One monolith
      ul.cons(aria-label="Drawbacks")
        li(v-for="x in today" :key="x") {{ x }}
    div.recommended
      small Target
      h3 Six services
      ul.pros(aria-label="Gains")
        li(v-for="x in target" :key="x") {{ x }}
    Notes
      p B: compare with marker="'→'", a before and an after; the after is .recommended.

  //- ---------------------------------------------------------------- kickers
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 7
    h1 Kickers
    p Context above the title
    Notes
      p p.kicker: a short line above a title. Every section here has one.

  Slide(v-if="plain")
    h2 Northwind cut checkout time by 40%
    h3 Case study · Retail
    ul
      li(v-for="x in caseStudy" :key="x") {{ x }}
      li Checkout time: 2.5 s at p50 (−40%)
    Notes
      p A: the category as a subtitle under the title.
  Slide(v-else)
    p.kicker(:class="v.kicker") Case study · Retail
    h2 Northwind cut checkout time by 40%
    .cols.middle.grow(style="--ar-cols: 3fr 2fr")
      ul
        li(v-for="x in caseStudy" :key="x") {{ x }}
      Stat.text-lg(:class="v.stat" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") was 4.1 s
    Notes
      p B: p.kicker right before the h2 joins the header; the h2 still names the slide. Look: plain, pill, line.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Three bets for next year
    div(v-for="(b, i) in bets" :key="b.name")
      h3 Bet {{ i + 1 }}: {{ b.name }}
      p {{ b.what }}
    Notes
      p A: columns of text, the number in the heading.
  Slide.middle(v-else)
    h2 Three bets for next year
    .cols-3
      .card(v-for="(b, i) in bets" :key="b.name" :class="v.card")
        p.kicker(:class="v.kicker") Bet {{ i + 1 }}
        h3 {{ b.name }}
        p.muted {{ b.what }}
    Notes
      p B: a kicker over each card's heading, anywhere it looks the same.

  //- ---------------------------------------------------------------- closing
  Slide(layout="cover")
    p.kicker(v-if="!plain" :class="v.kicker") Next step
    .bar(v-else)
    h1 Choose the defaults
    p.muted Every look on these slides is one class away
    Notes
      p Closing: each open decision is on the board beside the deck; its dot is the PR's recommendation.
</template>

<script setup>
import { computed } from 'vue'
import { ProgressBar } from 'araojs'
import VariantPanel from '../board/VariantPanel.vue'
import { useVariants } from '../board/variants.js'

// ---- the board: the open decisions, as their PRs left them (the default is the recommendation)
const decisions = [
  {
    key: 'ab', title: 'Version', primary: true, default: 'b',
    options: [
      { value: 'a', letter: 'A', label: 'plain Arao', hotkey: 'a', quiet: true, hint: 'The same content, written with what Arao had before: layouts, lists, a bare table, text. The looks below apply to B.' },
      { value: 'b', letter: 'B', label: 'with components', hotkey: 'b' },
    ],
  },
  { key: 'table', title: 'Table', recommended: 'lined', options: ['lined', 'striped', 'boxed', 'minimal'], toggle: { key: 'compact', label: 'compact' } },
  { key: 'card', title: 'Card', recommended: 'flat', options: ['flat', 'outlined', 'elevated'] },
  { key: 'badge', title: 'Badge', recommended: 'neutral', options: ['neutral', 'accent', 'outlined'] },
  { key: 'stat', title: 'Stat', recommended: 'plain', options: ['plain', 'card', 'rule', { value: 'card rule', label: 'card + rule' }] },
  { key: 'callout', title: 'Callout', recommended: 'rule', options: ['rule', 'filled', 'outlined'] },
  { key: 'process', title: 'Process', recommended: 'circles', options: ['circles', 'chevrons', 'connected'] },
  { key: 'compare', title: 'Compare', recommended: 'panels', options: ['panels', 'columns'] },
  { key: 'kicker', title: 'Kicker', recommended: '', options: [{ value: '', label: 'plain' }, 'pill', 'line'] },
]
const board = useVariants('arao-board:components', decisions)
const v = board.state
const plain = computed(() => v.ab === 'a')

// which decisions each slide shows (by its title): the board marks them there and jumps to them
const uses = {
  'Slides that look finished': ['kicker'],
  'Revenue by region': ['table'],
  'Which vendor fits': ['table'],
  'Choose a plan': ['card', 'badge'],
  'Platform initiatives this half': ['card', 'badge'],
  'Q3 at a glance': ['stat'],
  'Platform reliability': ['stat'],
  'Checkout outage, 14 March': ['callout'],
  'Before you move to API v2': ['callout'],
  'The decision': ['callout'],
  'How a change ships': ['process'],
  'Build or buy': ['compare'],
  'From one monolith to six services': ['compare'],
  'Kickers': ['kicker'],
  'Northwind cut checkout time by 40%': ['kicker', 'stat'],
  'Three bets for next year': ['kicker', 'card'],
  'Choose the defaults': ['kicker'],
}

// ---- the content, the same in A and B
const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
const revenue = [
  { region: 'Americas', q: [6.1, 6.4, 6.9, 7.7], yoy: '+12%' },
  { region: 'EMEA', q: [4.2, 4.6, 5.1, 5.8], yoy: '+14%' },
  { region: 'APAC', q: [1.8, 2.0, 2.3, 2.9], yoy: '+31%' },
  { region: 'LATAM', q: [0.9, 1.0, 1.1, 1.3], yoy: '+22%' },
]
const totals = quarters.map((_, i) => revenue.reduce((sum, r) => sum + r.q[i], 0))
const totalYoy = '+16%'

const vendors = ['Northwind', 'Contoso', 'Fabrikam']
const markWords = { yes: 'Yes', no: 'No', partial: 'Partly' }
const matrix = [
  { name: 'Single sign-on', marks: ['yes', 'yes', 'yes'] },
  { name: 'Audit log', marks: ['yes', 'partial', 'no'] },
  { name: 'EU data residency', marks: ['yes', 'no', 'yes'] },
  { name: 'SCIM provisioning', marks: ['yes', 'partial', 'no'] },
  { name: '99.9% uptime SLA', marks: ['yes', 'yes', 'partial'] },
]

const plans = [
  { name: 'Starter', tag: 'Small teams', price: '$0', per: 'Free for one team', features: ['Five projects', 'Community support', 'Weekly backups'] },
  { name: 'Business', price: '$24', per: 'Per user, per month', recommended: true, features: ['Unlimited projects', 'Single sign-on', 'Daily backups'] },
  { name: 'Enterprise', tag: 'Large companies', price: 'Custom', per: 'Billed yearly', features: ['Dedicated region', 'Audit log', '24/7 support'] },
]

// icon names written out here, so the Vite plugin finds and builds them in
const initiatives = [
  { icon: 'lucide:key-round', name: 'Single sign-on', what: 'Every internal tool behind one login', status: 'Shipped' },
  { icon: 'lucide:gauge', name: 'Faster builds', what: 'From 14 to 4 minutes a pipeline', status: 'In progress' },
  { icon: 'lucide:shield-check', name: 'SOC 2 Type II', what: 'The audit window opens in March', status: 'Planned' },
]

const kpis = [
  { value: '€14.3M', label: 'Revenue', delta: '+18%', caption: 'year on year' },
  { value: '64', unit: '%', label: 'Gross margin', delta: '+3 pt', caption: 'vs Q2' },
  { value: '1.8', unit: '%', label: 'Monthly churn', delta: '−0.4 pt', good: 'down', caption: 'vs Q2' },
]
const reliability = [
  { value: '99.95', unit: '%', label: 'Uptime', delta: '+0.03 pt' },
  { value: '120', unit: 'ms', label: 'p95 latency', delta: '−42 ms', good: 'down' },
  { value: '48', label: 'Deploys a day', delta: '+31' },
  { value: '18', unit: 'min', label: 'Time to restore', delta: '−9 min', good: 'down' },
]

const outage = [
  'A config flag turned off card payments in two regions',
  'Detected in 3 minutes, fixed in 41',
  'No orders lost: 2,300 retried automatically',
]

const roadmap = [
  { when: 'Q1', what: 'Map every dependency', state: 'done' },
  { when: 'Q2', what: 'Write to both stores', state: 'done' },
  { when: 'Q3', what: 'Move reads over', state: 'current' },
  { when: 'Q4', what: 'Switch the old store off' },
]
const pipeline = [
  { name: 'Plan', what: 'Scoped in one ticket' },
  { name: 'Build', what: 'Reviewed by a peer' },
  { name: 'Test', what: 'Green in CI' },
  { name: 'Release', what: 'Behind a flag' },
  { name: 'Measure', what: 'Watched for a week' },
]
const minutes = [
  { at: '14:02', what: 'A config flag flips in two regions' },
  { at: '14:05', what: 'Alert: card payments failing' },
  { at: '14:21', what: 'Cause found: the flag' },
  { at: '14:43', what: 'Flag reverted, payments back' },
]

const build = { pros: ['Fits our process exactly', 'No licence to renew'], cons: ['Six months to a first release', 'Two engineers to run it'] }
const buy = { pros: ['Live next quarter', 'Support and SLA included'], cons: ['€40k a year in licences', 'Their roadmap, not ours'] }
const today = ['A release every two weeks', 'One failure stops everything', 'Scale all of it, or nothing']
const target = ['Each team ships when ready', 'A failure stays in its service', 'Scale only what is busy']

const caseStudy = ['Six weeks, one team of four', 'No new hardware: a cache and one query', 'Conversion up 6% in the first month']
const bets = [
  { name: 'One platform', what: 'Every team ships the same way' },
  { name: 'Data we trust', what: 'One source for every metric' },
  { name: 'Faster onboarding', what: 'Productive in a week, not a month' },
]
</script>
