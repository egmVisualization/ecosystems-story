import { useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useDimensions } from './hooks/useDimensions'
import {
  nation, stateBorders, allStateShapes,
  cityMarks, stateMarks, countyMarks, regionMarks, describeAssessment,
} from './mapData'

// Responsive wrapper: the CSS gives this box the map's shape; the hook measures it.
export default function ResponsiveStoryMap(props) {
  const mapRef = useRef(null)
  const { width, height } = useDimensions(mapRef)

  return (
    <div ref={mapRef} className="map-box">
      <StoryMap width={width} height={height} {...props} />
    </div>
  )
}

// Counties appear in the story only for county-level assessments;
// counties that belong to a region are drawn as part of the region's merged shape.
const countyOwn = m => m.own.filter(a => a.level === 'County')
const ownFor = m => (m.kind === 'county' ? countyOwn(m) : m.own)

function StoryMap({ width, height, step, shown, highlight }) {
  const svgRef = useRef(null)
  const [hovered, setHovered] = useState(null)

  // ----- Map math (D3), recalculated only when the size changes -----
  const geo = useMemo(() => {
    if (!width || !height) return null
    const fit = d3.geoIdentity().fitSize([width, height], nation)
    const path = d3.geoPath(fit)
    const withPath = m => ({ ...m, d: path(m.shape), center: path.centroid(m.shape) })
    return {
      background: allStateShapes.map(f => ({ key: f.id, d: path(f) })),
      borders: path(stateBorders),
      // Largest to smallest, so smaller places are drawn on top
      areas: [
        ...stateMarks.map(withPath),
        ...regionMarks.map(withPath),
        ...countyMarks.filter(m => countyOwn(m).length).map(withPath),
      ],
      cities: cityMarks.map(m => ({ ...m, xy: fit(m.point) })),
    }
  }, [width, height])

  if (!geo) return null

  const narrow = width < 560
  const cityRadius = narrow ? 4 : 5.5

  // ----- Each place's state at this step: hidden, earlier work, or this chapter -----
  const stateOf = m => {
    const own = ownFor(m)
    if (own.some(a => highlight.has(a.id))) return 'current'
    if (own.some(a => shown.has(a.id))) return 'earlier'
    return 'hidden'
  }

  // Labels for this chapter's places (not states, which readers recognize by shape)
  const labelOf = m => (m.kind === 'county' ? m.first.name : m.kind === 'region' ? m.label : m.first.name)

  // ----- Hover tooltip (mouse only); lists only what the story has reached -----
  function pointerAt(event) {
    const box = svgRef.current.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const interactions = mark => ({
    onPointerMove: event => {
      if (event.pointerType === 'mouse') setHovered({ mark, ...pointerAt(event) })
    },
    onPointerLeave: () => setHovered(null),
  })
  const hoveredAssessments = hovered
    ? hovered.mark.assessments.filter(a => shown.has(a.id))
    : []

  const currentAreas = geo.areas.filter(m => m.kind !== 'state' && stateOf(m) === 'current')
  const currentCities = geo.cities.filter(m => stateOf(m) === 'current')

  return (
    <>
      <svg ref={svgRef} width={width} height={height} className="map" aria-hidden="true">
        {geo.background.map(s => <path key={s.key} d={s.d} className="land" />)}

        {geo.areas.map(m => (
          <path key={m.key} d={m.d}
            className={`story-mark area ${stateOf(m)} ${m.kind}`} {...interactions(m)} />
        ))}

        <path d={geo.borders} className="borders" />

        {/* This chapter's cities pulse once when the step begins */}
        {currentCities.map(m => (
          <circle key={`pulse-${step}-${m.key}`} cx={m.xy[0]} cy={m.xy[1]} r={cityRadius}
            className="pulse" />
        ))}

        {geo.cities.map(m => (
          <circle key={m.key} cx={m.xy[0]} cy={m.xy[1]}
            r={stateOf(m) === 'current' ? cityRadius + 1.5 : cityRadius}
            className={`story-mark city ${stateOf(m)}`} {...interactions(m)} />
        ))}

        {/* Names of this chapter's places, on wider screens */}
        {!narrow && (
          <g className="place-labels">
            {currentAreas.map(m => (
              <text key={`label-${m.key}`} x={m.center[0]} y={m.center[1]}
                textAnchor={m.kind === 'region' ? 'middle' : 'start'}
                dx={m.kind === 'region' ? 0 : 10} dy="0.35em">
                {labelOf(m)}
              </text>
            ))}
            {currentCities.map(m => {
              // Near the right edge, the label goes under the dot so it isn't cut off
              const nearEdge = m.xy[0] > width - 100
              return (
                <text key={`label-${m.key}`}
                  x={nearEdge ? m.xy[0] + 6 : m.xy[0] + 9}
                  y={nearEdge ? m.xy[1] + 17 : m.xy[1]}
                  textAnchor={nearEdge ? 'end' : 'start'} dy="0.35em">
                  {labelOf(m)}
                </text>
              )
            })}
          </g>
        )}

        {hovered && hovered.mark.d && <path d={hovered.mark.d} className="highlight" />}
        {hovered && hovered.mark.xy && (
          <circle cx={hovered.mark.xy[0]} cy={hovered.mark.xy[1]} r={cityRadius + 4} className="highlight" />
        )}
      </svg>

      {hovered && hoveredAssessments.length > 0 && !narrow && (
        <div
          className="map-tooltip"
          style={{
            left: hovered.x > width - 270 ? hovered.x - 260 : hovered.x + 14,
            top: hovered.y,
            transform: hovered.y > height * 0.6 ? 'translateY(calc(-100% - 14px))' : 'translateY(14px)',
          }}
        >
          <strong className="detail-place">{hovered.mark.label}</strong>
          <ul className="detail-list">
            {hoveredAssessments.map(a => <li key={a.id}>{describeAssessment(a)}</li>)}
          </ul>
        </div>
      )}

      <ul className="map-legend">
        <li><span className="key key-current" />This chapter</li>
        <li><span className="key key-earlier" />Earlier work</li>
      </ul>
    </>
  )
}
