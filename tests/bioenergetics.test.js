// SPDX-License-Identifier: AGPL-3.0-or-later
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const bio = require("../src/bioenergetics.js");

describe("Repository compliance & trilingual UI", () => {
  it("enforces AGPL-3.0-or-later SPDX and author identity", () => {
    const srcCode = fs.readFileSync("src/bioenergetics.js", "utf8");
    const testCode = fs.readFileSync("tests/bioenergetics.test.js", "utf8");
    const html = fs.readFileSync("index.html", "utf8");
    assert.match(srcCode, /SPDX-License-Identifier: AGPL-3.0-or-later/);
    assert.match(testCode, /SPDX-License-Identifier: AGPL-3.0-or-later/);
    assert.match(html, /Pedro Sordo Mart\u00ednez/);
    assert.match(html, /amurlaniakea@gmail\.com/);
    assert.match(html, /https:\/\/github\.com\/amurlaniakea\/Krebs-ETC-Bioenergetics-Lab/);
    assert.match(html, /https:\/\/dev\.to\/magopredator/);
  });
  it("supports ES, EN, and FR language switching", () => {
    const html = fs.readFileSync("index.html", "utf8");
    assert.match(html, /data-lang="es"/);
    assert.match(html, /data-lang="en"/);
    assert.match(html, /data-lang="fr"/);
  });
});

describe("Bioenergetics physics & enzyme kinetics", () => {
  it("computes Nernst delta pH term near -61.5 mV per pH unit at 310.15 K", () => {
    const term = bio.nernstChemicalPotentialMv(0.8, 310.15);
    assert.ok(term < -48 && term > -50);
  });
  it("combines membrane potential and chemical gradient into PMF", () => {
    const pmf = bio.protonMotiveForceMv(-160, 0.8, 310.15);
    assert.ok(pmf < -205 && pmf > -212);
  });
  it("follows Michaelis-Menten saturation and ATP synthase Hill response", () => {
    assert.equal(bio.michaelisMenten(100, 10, 10), 50);
    assert.equal(bio.michaelisMenten(100, 0, 10), 0);
    assert.ok(bio.atpSynthesisRate(-200) > bio.atpSynthesisRate(-110));
  });

  it("provides severe hypoxia and DNP uncoupler presets reducing PMF and ATP rate", () => {
    const norm = bio.applyBioPreset("normoxia");
    const hyp = bio.applyBioPreset("hypoxia");
    const dnp = bio.applyBioPreset("dnp");
    assert.ok(hyp.oxygen <= 0.1);
    assert.ok(dnp.dnpUncoupler >= 0.7);
    const pmfNorm = bio.protonMotiveForceMv(norm.deltaPsiMv, norm.deltaPh);
    const pmfHyp = bio.protonMotiveForceMv(hyp.deltaPsiMv, hyp.deltaPh);
    const pmfDnp = bio.protonMotiveForceMv(dnp.deltaPsiMv, dnp.deltaPh);
    assert.ok(bio.atpSynthesisRate(pmfNorm) > bio.atpSynthesisRate(pmfHyp));
    assert.ok(bio.atpSynthesisRate(pmfNorm) > bio.atpSynthesisRate(pmfDnp));
  });

  it("uses upload-pages-artifact@v4 in GitHub Pages workflow", () => {
    const wf = fs.readFileSync(".github/workflows/pages.yml", "utf8");
    assert.match(wf, /actions\/upload-pages-artifact@v4/);
  });

  it("includes valid CITATION.cff metadata with Zenodo DOIs", () => {
    const cff = fs.readFileSync("CITATION.cff", "utf8");
    assert.match(cff, /cff-version: 1\.2\.0/);
    assert.match(cff, /10\.5281\/zenodo\.25070225/);
    assert.match(cff, /10\.5281\/zenodo\.25070224/);
    assert.match(cff, /AGPL-3\.0-or-later/);
  });
});
