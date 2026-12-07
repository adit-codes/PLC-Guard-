// Sample content. Later the backend will send the state: none, low, medium, high or critical.
export const analysisStates = {
  critical: {
    label: 'Critical',
    flag: 'Logic bomb suspected',
    explanation:
      'The incoming code removes the high-level safety stop and keeps the inlet valve open when a hidden condition is met. The tank can overflow. Review the change and the PLC program to ensure it is safe.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: { level: 100, inlet: 'Open', safetyStop: 'Removed' },
  },
}