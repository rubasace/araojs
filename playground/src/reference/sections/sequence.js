// Timeline and Process: a sequence of items (TimelineItem, ProcessStep) and where it stands:
// fixed (current), automatic (v-step on the items), advancing (advance), bound (:current from
// the slide's step), none (:current="false"), and one item's own state.
import { bind, n, note } from '../tree.js'
import { choice, ex, opt, range, slide, token, tokenStyle } from '../kit.js'

const MILESTONES = [['Q1', 'Interviews with twelve customers'], ['Q2', 'A beta with three of them'], ['Q3', 'General availability'], ['Q4', 'Two more regions'], ['2027', 'A partner programme'], ['2028', 'Self-serve onboarding']]
const STEPS = [['Discover', 'Interview the people'], ['Define', 'One problem worth it'], ['Design', 'Sketch, test, choose'], ['Build', 'The smallest answer'], ['Measure', 'Ship to a few'], ['Scale', 'Roll it out']]

// the ways a sequence says where it stands (the live slides' "current" control)
const MODES = [opt('', 'not set (no state)'), opt('fixed', 'current="2"'), opt('false', ':current="false"'), opt('advance', 'advance'), opt('auto', 'v-step on the items'), opt('bound', 'bound: :current="step - 1"')]

// the list and its items, for a mode: [list attrs, item opts(i), slide opts]
function where(s, count) {
  const list = {}
  let slideScoped = false
  if (s.mode === 'fixed') list.current = String(Math.min(Number(s.at), count))
  if (s.mode === 'false') list.current = false
  if (s.mode === 'advance') list.advance = true
  if (s.mode === 'bound') { list.current = bind('step - 1', (step) => step - 1); slideScoped = true }
  const item = (i) => (s.mode === 'auto' && i > 0 ? i + 1 : null)
  return { list, item, slideScoped }
}
// the bound mode adds no step: the slide's steps come from what else is on it (a line per step here)
const boundSteps = (count) => n('p.muted.text-sm', range(count + 1).slice(1).map((k) => n('span', { step: k, inline: true }, `step ${k} `)))

const timeline = {
  id: 'timeline',
  title: 'Timeline',
  group: 'Components',
  summary: 'Milestones in time: TimelineItems on a line, down the block or across it. Where it stands: fixed, automatic with v-step, advancing with the slide\'s steps, or bound; done items in colour, the current one marked.',
  props: ['Timeline', 'TimelineItem'],
  controls: [
    choice('direction', 'direction', [opt('', 'vertical (default)'), opt('horizontal')]),
    choice('items', 'Items', [opt(3), opt(4), opt(5), opt(6)], 4),
    choice('mode', 'Where it stands', MODES, 'fixed'),
    choice('at', 'current=', range(6).map((i) => opt(String(i))), '2', { when: (s) => s.mode === 'fixed' }),
    choice('own', 'One item\'s own state (item 4)', [opt('', 'none'), opt('done'), opt('current'), opt('upcoming')]),
    token('--ar-timeline-dot-size', '--ar-timeline-dot-size', [opt('.35em'), opt('.8em')]),
    token('--ar-timeline-gap', '--ar-timeline-gap', [opt('.3em'), opt('1.4em')]),
    token('--ar-timeline-color', '--ar-timeline-color', [opt('var(--ar-success-color)', 'success')]),
    token('--ar-timeline-line-color', '--ar-timeline-line-color', [opt('var(--ar-accent-color)', 'accent')]),
    token('--ar-timeline-current-color', '--ar-timeline-current-color', [opt('var(--ar-danger-color)', 'danger')]),
    token('--ar-timeline-upcoming-opacity', '--ar-timeline-upcoming-opacity', [opt('1'), opt('.3')]),
  ],
  build(s, self) {
    const count = Number(s.items)
    const w = where(s, count)
    const list = n('Timeline', { attrs: { direction: s.direction || undefined, ...w.list }, style: tokenStyle(self, s) },
      MILESTONES.slice(0, count).map(([label, what], i) => n('TimelineItem', { attrs: { label, state: i === 3 && s.own ? s.own : undefined }, step: w.item(i) }, what)))
    const sl = n('Slide', { scoped: w.slideScoped, attrs: {} }, n('h2', 'Timeline'), list, s.mode === 'bound' && boundSteps(count))
    return sl
  },
  howto: [
    note('fixed: before it done, after it upcoming'),
    n('Timeline', { attrs: { current: '2' } },
      n('TimelineItem', { attrs: { label: 'Q1' } }, 'Interviews'),
      n('TimelineItem', { attrs: { label: 'Q2' } }, 'A beta'),
      n('TimelineItem', { attrs: { label: 'Q3' } }, 'General availability')),
    note('across, the current one moving at each step'),
    n('Timeline', { attrs: { direction: 'horizontal', advance: true } },
      n('TimelineItem', { attrs: { label: '2019' } }, 'Founded'),
      n('TimelineItem', { attrs: { label: '2021' } }, 'Series A'),
      n('TimelineItem', { attrs: { label: '2024' } }, 'Four offices')),
  ],
  gallery: [
    slide({},
      n('h2', 'Timeline · where it stands'),
      n('.cols-4.text-sm',
        ex('not set: no state', n('Timeline', MILESTONES.slice(0, 3).map(([l, w]) => n('TimelineItem', { attrs: { label: l } }, w)))),
        ex('current="2"', n('Timeline', { attrs: { current: '2' } }, MILESTONES.slice(0, 3).map(([l, w]) => n('TimelineItem', { attrs: { label: l } }, w)))),
        ex(':current="false": seen, none current', n('Timeline', { attrs: { current: false } }, MILESTONES.slice(0, 3).map(([l, w], i) => n('TimelineItem', { attrs: { label: l, state: i === 0 ? 'done' : undefined } }, w)))),
        ex('state= on one item wins', n('Timeline', { attrs: { current: '1' } }, MILESTONES.slice(0, 3).map(([l, w], i) => n('TimelineItem', { attrs: { label: l, state: i === 2 ? 'done' : undefined } }, w)))),
      ),
    ),
    slide({},
      n('h2', 'Timeline · horizontal'),
      n('.stack.text-sm',
        ex('direction="horizontal" current="3"', n('Timeline', { attrs: { direction: 'horizontal', current: '3' } }, MILESTONES.slice(0, 5).map(([l, w]) => n('TimelineItem', { attrs: { label: l } }, w)))),
        ex('six items, no state', n('Timeline', { attrs: { direction: 'horizontal' } }, MILESTONES.map(([l, w]) => n('TimelineItem', { attrs: { label: l } }, w)))),
      ),
    ),
    n('Slide', { attrs: {} },
      n('h2', 'Timeline · advance: one step per item'),
      n('p.text-sm', 'Press → : item 1 is current at the first step, then 2, then 3.'),
      n('Timeline', { attrs: { direction: 'horizontal', advance: true } }, MILESTONES.slice(0, 3).map(([l, w]) => n('TimelineItem', { attrs: { label: l } }, w))),
    ),
    n('Slide', { attrs: {} },
      n('h2', 'Timeline · v-step on the items: the last shown is current'),
      n('Timeline', MILESTONES.slice(0, 4).map(([l, w], i) => n('TimelineItem', { attrs: { label: l }, step: i ? i + 1 : null }, w))),
    ),
  ],
  api: { tokens: ['--ar-timeline-'] },
}

const process = {
  id: 'process',
  title: 'Process',
  group: 'Components',
  summary: 'The numbered steps of a method: ProcessSteps on a band of chevrons, across. Where it stands as a Timeline: fixed, automatic, advancing, bound.',
  props: ['Process', 'ProcessStep'],
  controls: [
    choice('items', 'Steps', [opt(3), opt(4), opt(5), opt(6)], 4),
    choice('mode', 'Where it stands', MODES, 'fixed'),
    choice('at', 'current=', range(6).map((i) => opt(String(i))), '2', { when: (s) => s.mode === 'fixed' }),
    choice('start', 'start', [opt('', '1 (default)'), opt('4'), opt('10')]),
    choice('reversed', 'reversed', [opt('', 'no'), opt(true, 'reversed')]),
    choice('text', 'Step text', [opt('both', 'title + text'), opt('title', 'title only')]),
    choice('own', 'One step\'s own state (step 3)', [opt('', 'none'), opt('done'), opt('current'), opt('upcoming')]),
    token('--ar-process-chevron-size', '--ar-process-chevron-size', [opt('1.2em'), opt('2.2em')]),
    token('--ar-process-chevron-shade', '--ar-process-chevron-shade', [opt('none')]),
    token('--ar-process-gap', '--ar-process-gap', [opt('0'), opt('1em')]),
    token('--ar-process-color', '--ar-process-color', [opt('var(--ar-success-color)', 'success')]),
    token('--ar-process-current-chevron-color', '--ar-process-current-chevron-color', [opt('var(--ar-danger-color)', 'danger')]),
    token('--ar-process-upcoming-opacity', '--ar-process-upcoming-opacity', [opt('1'), opt('.3')]),
  ],
  build(s, self) {
    const count = Number(s.items)
    const w = where(s, count)
    const list = n('Process', { attrs: { ...w.list, start: s.start || undefined, reversed: s.reversed || undefined }, style: tokenStyle(self, s) },
      STEPS.slice(0, count).map(([title, what], i) => n('ProcessStep', { attrs: { title, state: i === 2 && s.own ? s.own : undefined }, step: w.item(i) }, s.text === 'both' ? what : null)))
    return n('Slide', { scoped: w.slideScoped, attrs: {} }, n('h2', 'Process'), list, s.mode === 'bound' && boundSteps(count))
  },
  howto: [
    n('Process', { attrs: { current: '2' } },
      n('ProcessStep', { attrs: { title: 'Plan' } }, 'Scope and budget'),
      n('ProcessStep', { attrs: { title: 'Build' } }, 'Two-week sprints'),
      n('ProcessStep', { attrs: { title: 'Run' } }, 'On call, measured')),
    note('advancing: every step shown, the current one a step further at each press'),
    n('Process', { attrs: { advance: true } },
      n('ProcessStep', { attrs: { title: 'Plan' } }),
      n('ProcessStep', { attrs: { title: 'Build' } }),
      n('ProcessStep', { attrs: { title: 'Run' } })),
  ],
  howtoColumns: '1fr 1fr',
  gallery: [
    slide({},
      n('h2', 'Process · where it stands'),
      n('.stack.text-sm',
        ex('not set: no state', n('Process', STEPS.slice(0, 4).map(([t, w]) => n('ProcessStep', { attrs: { title: t } }, w)))),
        ex('current="3"', n('Process', { attrs: { current: '3' } }, STEPS.slice(0, 4).map(([t, w]) => n('ProcessStep', { attrs: { title: t } }, w)))),
        ex(':current="false", step 1 state="done"', n('Process', { attrs: { current: false } }, STEPS.slice(0, 4).map(([t, w], i) => n('ProcessStep', { attrs: { title: t, state: i === 0 ? 'done' : undefined } }, w)))),
      ),
    ),
    slide({},
      n('h2', 'Process · numbers and lengths'),
      n('.stack.text-sm',
        ex('start="4": 04, 05, 06', n('Process', { attrs: { start: '4', current: '1' } }, STEPS.slice(3, 6).map(([t, w]) => n('ProcessStep', { attrs: { title: t } }, w)))),
        ex('reversed', n('Process', { attrs: { reversed: true } }, STEPS.slice(0, 3).map(([t, w]) => n('ProcessStep', { attrs: { title: t } }, w)))),
        ex('six steps, titles only', n('Process', { attrs: { current: '4' } }, STEPS.map(([t]) => n('ProcessStep', { attrs: { title: t } })))),
      ),
    ),
    slide({},
      n('h2', 'Process · two advancing lists play one after the other'),
      n('p.text-sm', { step: 2 }, 'A line at step 2: the first Process starts at step 3.'),
      n('Process.text-sm', { attrs: { advance: true } }, STEPS.slice(0, 3).map(([t]) => n('ProcessStep', { attrs: { title: t } }))),
      n('Process.text-sm', { attrs: { advance: true } }, STEPS.slice(3, 6).map(([t]) => n('ProcessStep', { attrs: { title: t } }))),
    ),
  ],
  api: { tokens: ['--ar-process-'] },
}

export { timeline, process }
