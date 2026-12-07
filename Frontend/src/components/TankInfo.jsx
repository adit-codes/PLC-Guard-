import { useState } from 'react'

function TankInfo({ tank, onUpdateCode }) {
  // Time of the most recent fetch. This is simulated until the backend is connected.
  const [lastFetch] = useState(() => new Date().toLocaleTimeString())
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleFile(event) {
    const file = event.target.files[0]
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.st')) {
      setMessage('Choose a Structured Text (.st) file.')
      event.target.value = ''
      return
    }

    setSaving(true)
    setMessage('Saving trusted code...')
    try {
      await onUpdateCode(tank.id, file)
      setMessage(`Trusted code saved for ${tank.plc}.`)
    } catch (error) {
      setMessage(error.message || 'Could not save the trusted code.')
    } finally {
      setSaving(false)
      event.target.value = ''
    }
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
            {saving ? 'Saving...' : 'Update'}
            <input type="file" accept=".st" onChange={handleFile} disabled={saving} />
          </label>
        </dd>
      </dl>

      {message && <p className="tank-message" role="status">{message}</p>}
    </section>
  )
}

export default TankInfo
