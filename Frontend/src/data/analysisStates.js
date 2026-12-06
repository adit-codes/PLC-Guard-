// Sample content. Later the backend will send the state for each tank.
export const tankStates = {
  5001: 'critical',
  5002: 'none',
  5003: 'medium',
  5004: 'low',
  5005: 'high',
  5006: 'none',
  5007: 'none',
}

export const analysisStates = {
  none: {
    label: 'No change',
    flag: 'No logic changes detected',
    explanation:
      'The PLC program matches the trusted code. No action is needed.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: null,
  },
  low: {
    label: 'Low',
    flag: 'Minor changes detected',
    explanation:
      'Small edits such as comments or renamed variables were found. The tank behaviour is the same as with the trusted code.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
  },
  medium: {
    label: 'Medium',
    flag: 'Suspicious changes detected',
    explanation:
      'A timer and a threshold value were changed. The tank fills slightly higher than usual, but the safety stop still works. Review the change.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: { level: 82, inlet: 'Open', safetyStop: 'Active' },
  },
  high: {
    label: 'High',
    flag: 'High-risk modifications detected',
    explanation:
      'The high-level alarm limit was raised and part of the inlet valve logic was rewritten. The tank can come close to overflowing. Review the PLC program before accepting.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: { level: 92, inlet: 'Open', safetyStop: 'Delayed' },
  },
  critical: {
    label: 'Critical',
    flag: 'Logic bomb suspected',
    explanation:
      'The incoming code removes the high-level safety stop and keeps the inlet valve open when a hidden condition is met. The tank can overflow. Review the change and the PLC program to ensure it is safe.',
    trusted: { level: 70, inlet: 'Closed', safetyStop: 'Active' },
    incoming: { level: 100, inlet: 'Open', safetyStop: 'Removed' },
  },
}