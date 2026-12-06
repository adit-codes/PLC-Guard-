import { useEffect, useRef } from 'react'
import Plotly from 'plotly.js-dist-min'

const angles = Array.from({ length: 49 }, (_, i) => (i / 48) * 2 * Math.PI)

// Builds one circle for each [radius, height] pair and joins them into a surface
function surface(rings, color, opacity) {
  return {
    type: 'surface',
    x: rings.map(([r]) => angles.map((a) => r * Math.cos(a))),
    y: rings.map(([r]) => angles.map((a) => r * Math.sin(a))),
    z: rings.map(([, h]) => angles.map(() => h)),
    colorscale: [[0, color], [1, color]],
    showscale: false,
    opacity,
    hoverinfo: 'skip',
  }
}

function rim(height, color) {
  return {
    type: 'scatter3d',
    mode: 'lines',
    x: angles.map((a) => Math.cos(a)),
    y: angles.map((a) => Math.sin(a)),
    z: angles.map(() => height),
    line: { color, width: 5 },
    hoverinfo: 'skip',
  }
}

function TwinTank({ title, data, danger }) {
  const plotRef = useRef(null)

  useEffect(() => {
    const node = plotRef.current
    const level = data.level
    const water = danger ? '#B4433A' : '#4F8FA8'
    const edge = danger ? '#F08A80' : '#A69F95'
    const hidden = { visible: false }

    Plotly.newPlot(
      node,
      [
        surface([[0.97, 0], [0.97, level]], water, 1), // water side
        surface([[0, level], [0.97, level]], water, 1), // water top
        surface([[1, 0], [1, 100]], edge, 0.18), // tank wall
        rim(0, edge),
        rim(100, edge),
      ],
      {
        height: 300,
        margin: { l: 0, r: 0, t: 0, b: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        showlegend: false,
        scene: {
          xaxis: hidden,
          yaxis: hidden,
          zaxis: { ...hidden, range: [0, 105] },
          aspectmode: 'manual',
          aspectratio: { x: 1, y: 1, z: 1.3 },
          camera: { eye: { x: 1.5, y: 1.5, z: 0.7 } },
        },
      },
      { displayModeBar: false, responsive: true, scrollZoom: false }
    )

    return () => Plotly.purge(node)
  }, [data.level, danger])

  return (
    <figure className="twin-tank">
      <figcaption>{title}</figcaption>
      <div
        ref={plotRef}
        role="img"
        aria-label={`3D tank, ${data.level} percent full`}
      />
      <p className="twin-level">{data.level}% full</p>
      <p>Inlet valve: {data.inlet}</p>
      <p>Safety stop: {data.safetyStop}</p>
    </figure>
  )
}

function DigitalTwin({ trusted, incoming, danger = true }) {
  return (
    <div className="twin-grid">
      <TwinTank title="With trusted code" data={trusted} />
      {incoming && (
        <TwinTank title="With incoming code" data={incoming} danger={danger} />
      )}
    </div>
  )
}

export default DigitalTwin