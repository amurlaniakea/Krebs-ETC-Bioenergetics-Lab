// SPDX-License-Identifier: AGPL-3.0-or-later
// Author: Pedro Sordo Martínez <amurlaniakea@gmail.com>

const R = 8.314462618;
const F = 96485.33212;
const T_37C = 310.15;

function nernstChemicalPotentialMv(deltaPh, tempK = T_37C) {
  return -(2.302585093 * R * tempK / F) * 1000 * deltaPh;
}

function protonMotiveForceMv(deltaPsiMv, deltaPh, tempK = T_37C) {
  return deltaPsiMv + nernstChemicalPotentialMv(deltaPh, tempK);
}

function michaelisMenten(vmax, s, km) {
  if (s <= 0) return 0;
  return (vmax * s) / (km + s);
}

function atpSynthesisRate(pmfMv, maxRate = 100, halfPmf = -130, hill = 3.2) {
  const mag = Math.max(0, -pmfMv);
  const k = Math.abs(halfPmf);
  const num = Math.pow(mag, hill);
  return maxRate * (num / (Math.pow(k, hill) + num));
}


const BIO_PRESETS = {
  normoxia: { oxygen: 1.0, glucose: 1.0, dnpUncoupler: 0.0, deltaPsiMv: -165, deltaPh: 0.8 },
  hypoxia: { oxygen: 0.08, glucose: 0.85, dnpUncoupler: 0.0, deltaPsiMv: -75, deltaPh: 0.25 },
  dnp: { oxygen: 1.0, glucose: 1.0, dnpUncoupler: 0.85, deltaPsiMv: -45, deltaPh: 0.15 }
};

function applyBioPreset(name) {
  return BIO_PRESETS[name] || BIO_PRESETS.normoxia;
}

module.exports = {R, F, T_37C, nernstChemicalPotentialMv, protonMotiveForceMv, michaelisMenten, atpSynthesisRate, BIO_PRESETS, applyBioPreset };
