
import '../styles/Plantmap.css';

const MAP_WIDTH = 427;
const MAP_HEIGHT = 222;

const tankPositions = [
  // Left side
  { id: '5001', x: 40, y: 164, level: '95%' },
  { id: '5002', x: 83, y: 164, level: '45%' },

  // Upper right
  { id: '5003', x: 285, y: 70, level: '75%' },
  { id: '5004', x: 319, y: 70, level: '20%' },
  { id: '5006', x: 354, y: 70, level: '60%' },

  // Lower right
  { id: '5005', x: 282, y: 176, level: '85%' },
  { id: '5007', x: 319, y: 176, level: '50%' },
];

const statusColors = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#FBBF24',
  low: '#84CC16',
  'no-change': '#22D3EE',
  unavailable: '#64748B',
};

const facilities = [
  {
    id: 'control',
    label: 'CONTROL ROOM',
    symbol: '▣',
    x: 205,
    y: 112,
  },
  {
    id: 'maintenance',
    label: 'MAINTENANCE',
    symbol: '⚙',
    x: 385,
    y: 125,
  },
  {
    id: 'entry',
    label: 'ENTRY / EXIT',
    symbol: '⇄',
    x: 215,
    y: 198,
  },
];

function getPosition(x, y) {
  return {
    left: `${(x / MAP_WIDTH) * 100}%`,
    top: `${(y / MAP_HEIGHT) * 100}%`,
  };
}

function PlantMap({ tanks = [] }) {
  const tankById = new Map(tanks.map((tank) => [tank.id, tank]))
  const markers = tankPositions.map((position) => {
    const status = tankById.get(position.id)?.status || 'Unavailable'
    const statusKey = status.toLowerCase().replaceAll(' ', '-')
    return {
      ...position,
      status,
      statusColor: statusColors[statusKey] ? statusKey : 'unavailable',
    }
  })

  return (
    <section className="plant-map-section">

      {/* Heading */}
      <div className="plant-map-heading">
        <div>
          <h3>Plant Geographical Map</h3>
          <p>Fixed industrial facility layout and tank monitoring</p>
        </div>

        <span className="live-indicator">
          <span></span>
          LIVE MONITORING
        </span>
      </div>

      {/* Map container */}
      <div className="geo-map">

        {/* Background plant image */}
        <img
          src="/plant-layout.png"
          alt="Industrial plant layout"
          className="plant-layout-image"
        />

        {/* Seven tank markers */}
        {markers.map((tank) => (
          <div
            key={tank.id}
            className="tank-marker"
            style={{
              ...getPosition(tank.x, tank.y),
              '--marker-color': statusColors[tank.statusColor],
            }}
            title={`Tank ${tank.id} | ${tank.status} | Level ${tank.level}`}
          >
            <div className="tank-ring"></div>

            <span className="tank-label">
              T-{tank.id}
            </span>
          </div>
        ))}

        {/* Facility markers */}
        {facilities.map((facility) => (
          <div
            key={facility.id}
            className={`site-marker site-${facility.id}`}
            style={getPosition(facility.x, facility.y)}
            title={facility.label}
          >
            <span className="site-symbol">
              {facility.symbol}
            </span>

            <span className="site-label">
              {facility.label}
            </span>
          </div>
        ))}

      </div>

      {/* Status legend */}
      <div className="map-legend">

        <span className="legend-title">
          TANK STATUS
        </span>

        {Object.entries(statusColors).map(([status, color]) => (
          <div className="legend-item" key={status}>
            <span style={{ backgroundColor: color }}></span>
            {status.replace('-', ' ').toUpperCase()}
          </div>
        ))}

      </div>

    </section>
  );
}

export default PlantMap;
