
import { useState } from 'react'
import { PlusCircle, Upload, CheckCircle, X } from 'lucide-react'
import '../styles/TankInstallation.css'

const initialForm = {
  id: '',
  name: '',
  purpose: '',
  location: '',
  plc: '',
  capacity: '',
  height: '',
  fetchInterval: 60,
}

function TankInstallation({ tanks = [], onInstall }) {
  const [form, setForm] = useState(initialForm)
  const [codeFile, setCodeFile] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  function handleFileChange(event) {
    const file = event.target.files[0]

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.st')) {
      setError('Please upload a Structured Text (.st) file.')
      setCodeFile(null)
      event.target.value = ''
      return
    }

    setCodeFile(file)
    setError('')
    event.target.value = ''
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setError('')

    if (tanks.some(tank => tank.id === form.id.trim())) {
      setError('A tank with this ID is already installed.')
      return
    }

    if (!codeFile) {
      setError('Please upload the approved PLC code file.')
      return
    }

    const newTank = {
      ...form,
      id: form.id.trim(),
      name: form.name.trim(),
      fetchInterval: Number(form.fetchInterval),
      trustedCode: codeFile.name,
    }

    setSubmitting(true)
    try {
      await onInstall(newTank, codeFile)
      setForm(initialForm)
      setCodeFile(null)
      setMessage(`Tank ${newTank.id} installed successfully. Trusted code was saved for ${newTank.plc}.`)
    } catch (uploadError) {
      setError(uploadError.message || 'Could not save the trusted PLC code.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="installation-page">

      <div className="installation-heading">
        <div>
          <p>Register a new tank and configure its PLC connection.</p>
        </div>

        <span className="installation-tag">
          <PlusCircle size={15} />
          NEW INSTALLATION
        </span>
      </div>

      <form className="installation-form" onSubmit={handleSubmit}>

        <div className="form-section">
          <h3>01. Tank Information</h3>
          <p>Enter the basic identification details.</p>

          <div className="installation-grid">

            <div className="form-field">
              <label>Tank ID *</label>
              <input
                name="id"
                value={form.id}
                onChange={handleChange}
                placeholder="Example: 5008"
                required
              />
            </div>

            <div className="form-field">
              <label>Tank Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Tank 8"
                required
              />
            </div>

            <div className="form-field">
              <label>Purpose *</label>
              <input
                name="purpose"
                value={form.purpose}
                onChange={handleChange}
                placeholder="Water storage"
                required
              />
            </div>

            <div className="form-field">
              <label>Plant Location *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Section A"
                required
              />
            </div>

          </div>
        </div>

        <div className="form-section">
          <h3>02. Tank Specifications</h3>
          <p>Configure the physical properties of the tank.</p>

          <div className="installation-grid">

            <div className="form-field">
              <label>Tank Capacity *</label>
              <input
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="10,000 L"
                required
              />
            </div>

            <div className="form-field">
              <label>Tank Height *</label>
              <input
                name="height"
                value={form.height}
                onChange={handleChange}
                placeholder="4 m"
                required
              />
            </div>

          </div>
        </div>

        <div className="form-section">
          <h3>03. PLC Configuration</h3>
          <p>Connect the tank to its controlling PLC.</p>

          <div className="installation-grid">

            <div className="form-field">
              <label>PLC Controller *</label>
              <input
                name="plc"
                value={form.plc}
                onChange={handleChange}
                placeholder="PLC1"
                required
              />
            </div>

            <div className="form-field">
              <label>Code Fetch Interval (seconds) *</label>
              <input
                type="number"
                name="fetchInterval"
                min="1"
                value={form.fetchInterval}
                onChange={handleChange}
                required
              />
            </div>

          </div>
        </div>

        <div className="form-section">
          <h3>04. Trusted PLC Code</h3>
          <p>Upload the approved Structured Text program for this tank.</p>

          <label className="code-upload">
            <Upload size={24} />

            <span>
              {codeFile ? codeFile.name : 'Upload approved PLC code'}
            </span>

            <small>
              {codeFile
                ? 'File selected'
                : 'Supported format: .st'}
            </small>

            <input
              type="file"
              accept=".st"
              onChange={handleFileChange}
            />
          </label>

          {codeFile && (
            <button
              type="button"
              className="remove-file"
              onClick={() => setCodeFile(null)}
            >
              <X size={14} /> Remove file
            </button>
          )}
        </div>

        {error && (
          <div className="installation-error">
            {error}
          </div>
        )}

        {message && (
          <div className="installation-success" role="status">
            <CheckCircle size={17} />
            {message}
          </div>
        )}

        <div className="installation-actions">
          <button
            type="button"
            className="cancel-install"
            onClick={() => {
              if (submitting) return
              setForm(initialForm)
              setCodeFile(null)
              setError('')
              setMessage('')
            }}
          >
            Clear Form
          </button>

          <button type="submit" className="install-button" disabled={submitting}>
            <PlusCircle size={17} />
            {submitting ? 'Saving trusted code...' : 'Install Tank'}
          </button>
        </div>

      </form>
    </div>
  )
}

export default TankInstallation
