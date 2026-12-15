import { assessments } from './mapData'

// ===== The story's text =====
// Edit the words here. Each step's `chapter` must match a chapter id in assessments.json.

export const TITLE = 'Mapping local news ecosystems'

export const INTRO =
  'Impact Architects is a field leader in designing and implementing local news and ' +
  'information ecosystem assessments. Like all of our work, the assessments are built on ' +
  'our expertise in research methodologies, domain knowledge, and strong relationships with partners.'

// One step per chapter. `label` is the small heading on each card.
// `throughYear`: assessments that belong to no chapter appear once the story reaches their year.
export const STEPS = [
    {
    chapter: 'first',
    label: 'The first assessment, 2019',
    throughYear: 2019,
    text: (
      <>
        IA’s first ecosystem assessment took place in 2019. We partnered with the News
        Revenue Hub to assess Fort Worth. The work ultimately contributed to the
        development of the{' '}
        <a href="https://fortworthreport.org/" target="_blank" rel="noopener">
          Fort Worth Report
        </a>
        .
      </>
    ),
  },
  {
    chapter: 'pilot',
    label: 'The pilot, 2020–2021',
    throughYear: 2021,
    text: 'In 2020, the Democracy Fund, the Google News Initiative, and the Knight Foundation ' +
      'commissioned IA to develop an ecosystem assessment framework and playbook. We applied ' +
      'the framework to nine sites as a pilot project, completed in 2021.',
  },
  {
    chapter: 'knight',
    label: 'Knight Foundation, 2023',
    throughYear: 2023,
    text: 'In 2023, we updated our framework, and in partnership with the Knight Foundation, we ' +
      'applied the framework to seven Knight cities, some of which were updates to previous ' +
      'ecosystem assessments.',
  },
  {
    chapter: 'democracy-fund',
    label: 'Democracy Fund, 2024',
    throughYear: 2024,
    text: 'In 2024, we further refined the framework by moving away from framing around ' +
      '“health,” added civic engagement indicators, and updated our playbook. We applied the ' +
      'framework to 11 local news and information ecosystems that have received support from ' +
      'Democracy Fund.',
  },
  {
        chapter: 'press-forward',
    label: 'Press Forward Local Chapters',
    throughYear: 2026,
    text: 'Press Forward launched in 2023, requiring a deeper understanding of local news ' +
      'ecosystems for emerging Press Forward Local Chapters. ' +
      'We’ve supported six Local Chapters in their ecosystem assessments, ' +
      'and we’ve supported many others with strategic guidance and data analysis.',
  },
  {
    chapter: 'macarthur',
    label: 'MacArthur Foundation, 2025–2026',
    throughYear: 2026,
    text: 'As the evaluation and learning partner for the MacArthur Foundation’s Local News ' +
      'team, we’ve supported them with ecosystem assessments of their first four priority ' +
      'regions, which cover big swathes of the country. ' + 
      'The assessments have helped the Local News team understand the regions at a deeper level and execute their strategy.',
  },
]

export const CLOSING = {
  text: 'We’ve covered a lot of the map, but there’s plenty more to go. If you don’t see ' +
    'yourself here and may be in need of support,',
  linkText: 'reach out',
  email: 'lindsay@theimpactarchitects.com',
}

// ===== What the map shows at each step =====
// highlight: this step's chapter. shown: everything up to and including this step,
// plus unassigned assessments whose year the story has reached.
export function stepState(index) {
  const step = STEPS[index]
  const chaptersSoFar = new Set(STEPS.slice(0, index + 1).map(s => s.chapter))
  const shown = new Set(
    assessments
      .filter(a => (a.chapter ? chaptersSoFar.has(a.chapter) : a.year <= step.throughYear))
      .map(a => a.id)
  )
  const highlight = new Set(assessments.filter(a => a.chapter === step.chapter).map(a => a.id))
  return { shown, highlight }
}
