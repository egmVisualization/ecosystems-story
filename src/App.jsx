import { useMemo, useState } from 'react'
import { VIEWS, LEVELS, PLURAL, assessments, headline } from './mapData'
import { TITLE, INTRO, STEPS, CLOSING, stepState } from './story'
import { useActiveStep } from './hooks/useActiveStep'
import ResponsiveStoryMap from './StoryMap'
import ResponsiveExploreMap from './ExploreMap'
import iaLogo from './assets/ia-logo.png'
import './App.css'

export default function App() {
  const [activeStep, stepRef] = useActiveStep(STEPS.length)
  const [view, setView] = useState('All')

  // What the pinned map shows for the step being read
  const { shown, highlight } = useMemo(() => stepState(activeStep), [activeStep])

  return (
    <main className="story">
      {/* ===== Opening ===== */}
      <header className="story-header">
        <img src={iaLogo} alt="Impact Architects" className="logo" />
        <h1>{TITLE}</h1>
        <p className="lede">{INTRO}</p>

        <div className="numbers" aria-label="At a glance">
          <div className="number">
            <span className="figure">{headline.projects}</span>
            <span className="figure-label">assessment projects</span>
          </div>
          <div className="number">
            <span className="figure">{headline.ecosystems}</span>
            <span className="figure-label">unique ecosystems assessed</span>
          </div>
          <div className="number">
            <span className="figure">{headline.clients}</span>
            <span className="figure-label">clients</span>
          </div>
        </div>
      </header>

      {/* ===== The story: cards scroll past a pinned map ===== */}
      <section className="scrolly">
        <div className="scrolly-graphic">
          <div className="graphic-inner">
            <p className="graphic-label" aria-hidden="true">{STEPS[activeStep].label}</p>
            <ResponsiveStoryMap step={activeStep} shown={shown} highlight={highlight} />
          </div>
        </div>

        <div className="scrolly-steps">
          {STEPS.map((step, i) => (
            <div
              key={step.chapter}
              ref={stepRef(i)}
              data-step={i}
              className={i === activeStep ? 'step active' : 'step'}
            >
              <div className="step-card">
                <h2>{step.label}</h2>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Closing: the full, explorable map ===== */}
      <section className="closing">
        <p className="closing-text">
          {CLOSING.text}{' '}
          <a href={`mailto:${CLOSING.email}`}>{CLOSING.linkText}</a>.
        </p>

        <h2>Explore every assessment</h2>
        <div className="view-toggle" role="group" aria-label="Map view">
          {VIEWS.map(v => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {PLURAL[v]}
            </button>
          ))}
        </div>

        <ResponsiveExploreMap view={view} />

        {/* The full list: readable on any screen, and usable without a mouse */}
        <details className="assessment-list">
          <summary>See all {assessments.length} assessments as a list</summary>
          {LEVELS.map(level => (
            <div key={level} className="list-group">
              <h3>{PLURAL[level]}</h3>
              <ul>
                {assessments
                  .filter(a => a.level === level)
                  .sort((a, b) => a.area.localeCompare(b.area) || a.year - b.year)
                  .map(a => (
                    <li key={a.id}>
                      <span>{a.area}</span>
                      <span className="list-meta">
                        {a.reportUrl && (
                          <a href={a.reportUrl} target="_blank" rel="noopener"
                            aria-label={`Read the ${a.area} report (opens in a new tab)`}>
                            Report
                          </a>
                        )}
                        <span className="list-when">{a.status === 'In progress' ? 'In progress' : a.year}</span>
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </details>
      </section>
    </main>
  )
}
