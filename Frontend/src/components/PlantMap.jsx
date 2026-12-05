
import '../styles/PlantMap.css';

const MAP_WIDTH = 427;
const MAP_HEIGHT = 222;

const tanks = [
  // Left side
  { id: '5001', x: 40, y: 164, status: 'critical', level: '95%' },
  { id: '5002', x: 83, y: 164, status: 'safe', level: '45%' },

  // Upper right
  { id: '5003', x: 285, y: 65, status: 'medium', level: '75%' },
  { id: '5004', x: 321, y: 65, status: 'low', level: '20%' },
  { id: '5006', x: 354, y: 65, status: 'no-change', level: '60%' },

  // Lower right
  { id: '5005', x: 282, y: 174, status: 'high', level: '85%' },
  { id: '5007', x: 320, y: 174, status: 'safe', level: '50%' },
];

const statusColors = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#FBBF24',
  low: '#84CC16',
  safe: '#34D399',
  'no-change': '#22D3EE',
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

function PlantMap() {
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
        {tanks.map((tank) => (
          <div
            key={tank.id}
            className="tank-marker"
            style={{
              ...getPosition(tank.x, tank.y),
              '--marker-color': statusColors[tank.status],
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
