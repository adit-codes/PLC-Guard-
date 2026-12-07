import { useState } from 'react'

function TankInfo({ tank, onUpdateCode }) {
  // Time of the most recent fetch. This is simulated until the backend is connected.
  const [lastFetch] = useState(() => new Date().toLocaleTimeString())
  const [message, setMessage] = useState('')

  function handleFile(event) {
    const file = event.target.files[0]
    if (!file) return
    onUpdateCode(tank.id, file.name)
    setMessage('File selected. It is not saved to the backend yet.')
    event.target.value = ''
  }

  return (
    <section className="tank-info">
      <h3>{tank.name}</h3>

      <dl>
        <dt>Tank ID</dt>
        <dd>{tank.id}</dd>

        <dt>Purpose</dt>
        <dd>{tank.purpose}</dd>

        <dt>Location</dt>
        <dd>{tank.location}</dd>

        <dt>PLC controlled by</dt>
        <dd>{tank.plc}</dd>

        <dt>Capacity</dt>
        <dd>{tank.capacity}</dd>

        <dt>Height</dt>
        <dd>{tank.height}</dd>

        <dt>Fetch time</dt>
        <dd>{tank.fetchInterval} s</dd>

        <dt>Last fetch and status</dt>
        <dd>{lastFetch}, {tank.status}</dd>

        <dt>Trusted code</dt>
        <dd>
          <label className="update-button">
            Update
            <input type="file" accept=".st" onChange={handleFile} />
          </label>
        </dd>
      </dl>

      {message && <p className="tank-message" role="status">{message}</p>}
    </section>
  )
}

export default TankInfo