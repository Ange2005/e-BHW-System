// WBS 3.3.3 / 4.3.1 — Sample vaccination program — Assigned: Azhlie D. Ramos, Julius P. Quijano
// Vaccination program for infants: one visit at each milestone (months after birth).
// The TIMING (1, 3, 6 and 9 months) is the barangay's program.
// The vaccine NAMES below are samples — edit them to match your RHU / DOH schedule, then restart the backend.
module.exports = [
  { month: 1, vaccines: ['BCG', 'Hepatitis B'] },
  { month: 3, vaccines: ['Pentavalent 1', 'OPV 1', 'PCV 1'] },
  { month: 6, vaccines: ['Pentavalent 2', 'OPV 2', 'PCV 2'] },
  { month: 9, vaccines: ['MMR 1'] },
]
