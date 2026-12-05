
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  Polyline,
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import '../styles/PlantMap.css'

// SAMPLE coordinates near Chennai.
// Replace these with your actual plant GPS coordinates.
const tanks = [
  { id: '5001', position: [13.0827, 80.2707], status: 'critical' },
  { id: '5002', position: [13.0832, 80.2715], status: 'safe' },
  { id: '5003', position: [13.0820, 80.2720], status: 'high' },
  { id: '5004', position: [13.0815, 80.2708], status: 'safe' },
  { id: '5006', position: [13.0835, 80.2698], status: 'medium' },
]

const colors = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#FBBF24',
  safe: '#34D399',
  low: '#22D3EE',
}

function PlantMap() {
  const center = [13.0827, 80.2707]

  return (
    <section className="plant-map-section">
      <div className="plant-map-heading">
        <div>
          <h2>Plant Geographic Map</h2>
          <p>Geographical view of registered tanks</p>
        </div>
        <span className="map-live">● LIVE MONITORING</span>
      </div>

      <div className="geo-map">
        <MapContainer
          center={center}
          zoom={16}
          scrollWheelZoom={true}
          className="leaflet-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Tank markers */}
          {tanks.map((tank) => (
            <Marker
              key={tank.id}
              position={tank.position}
            >
              <Popup>
                <strong>Tank {tank.id}</strong>
                <br />
                Status:{' '}
                <span style={{ color: colors[tank.status] }}>
                  {tank.status.toUpperCase()}
                </span>
              </Popup>
            </Marker>
          ))}

          {/* Tank connection lines - illustrative */}
          <Polyline
            positions={tanks.map((tank) => tank.position)}
            pathOptions={{
              color: '#0891B2',
              weight: 3,
              dashArray: '8 8',
            }}
          />

          {/* Plant center marker */}
          <CircleMarker
            center={center}
            radius={7}
            pathOptions={{
              color: '#22D3EE',
              fillColor: '#22D3EE',
              fillOpacity: 1,
            }}
          >
            <Popup>Plant Control Center</Popup>
          </CircleMarker>
        </MapContainer>
      </div>

      <div className="map-legend">
        {Object.entries(colors).map(([status, color]) => (
          <span key={status}>
            <i style={{ backgroundColor: color }} />
            {status.toUpperCase()}
          </span>
        ))}
      </div>
    </section>
  )
}

export default PlantMap
