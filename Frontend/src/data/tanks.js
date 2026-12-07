// Sample values: replace with real tank data later
const rows = [
  // id, name, purpose, location, plc, capacity, height
  ['5001', 'Tank 1', 'Water storage', 'Section A', 'PLC1', '10,000 L', '4 m'],
  ['5002', 'Tank 2', 'Chemical mixing', 'Section B', 'PLC3', '5,000 L', '3 m'],
  ['5003', 'Tank 3', 'Raw water intake', 'Section A', 'PLC1', '15,000 L', '5 m'],
  ['5004', 'Tank 4', 'Chemical dosing', 'Section B', 'PLC2', '2,000 L', '2 m'],
  ['5005', 'Tank 5', 'Filtration feed', 'Section C', 'PLC2', '8,000 L', '3.5 m'],
  ['5006', 'Tank 6', 'Treated water storage', 'Section C', 'PLC3', '20,000 L', '6 m'],
  ['5007', 'Tank 7', 'Wastewater collection', 'Section D', 'PLC4', '12,000 L', '4.5 m'],
]

export const tanks = rows.map(
  ([id, name, purpose, location, plc, capacity, height]) => ({
    id,
    name,
    purpose,
    location,
    plc,
    capacity,
    height,
    fetchInterval: 30,
    trustedCode: 'approved.st',
  })
)

export function normalizePlcId(plc) {
  return String(plc || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
}

export function statusFromAnalysis(analysis) {
  const analyzedAt = Date.parse(analysis?.analyzed_at || '')
  if (!Number.isFinite(analyzedAt) || Date.now() - analyzedAt > 90_000) {
    return 'Unavailable'
  }

  const rawRiskLevel = analysis?.risk_assessment?.risk_level
  if (typeof rawRiskLevel !== 'string') return 'Unavailable'

  const riskLevel = rawRiskLevel.trim().toUpperCase().replace(/[_-]+/g, ' ')

  const statuses = {
    'NO CHANGE': 'No Change',
    'NO CHANGES': 'No Change',
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
    CRITICAL: 'Critical',
  }

  return statuses[riskLevel] || 'Unavailable'
}

export function tanksWithAnalysisStatuses(tankList, analysesByPlc, loading = false) {
  return tankList.map((tank) => {
    const plcKey = normalizePlcId(tank.plc)
    const plcResult = analysesByPlc[plcKey]

    const status = plcResult
      ? statusFromAnalysis(plcResult.analysis)
      : loading
        ? 'Loading'
        : 'Unavailable'

    return {
      ...tank,
      status,
    }
  })
}
