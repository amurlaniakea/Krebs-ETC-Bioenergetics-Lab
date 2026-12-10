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

module.exports = { R, F, T_37C, nernstChemicalPotentialMv, protonMotiveForceMv, michaelisMenten, atpSynthesisRate };
