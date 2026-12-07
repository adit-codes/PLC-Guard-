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
    fetchInterval: 60,
    status: 'Normal',
    trustedCode: 'approved.st',
  })
)