function mulberry32(seed) {
  let value = seed >>> 0;
  return function random() {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ result >>> 15, result | 1);
    result ^= result + Math.imul(result ^ result >>> 7, result | 61);
    return ((result ^ result >>> 14) >>> 0) / 4294967296;
  };
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function summarize(values) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length - 1);
  return { mean, standardError: Math.sqrt(variance / values.length) };
}

self.onmessage = (event) => {
  const { settings, trials } = event.data;
  const hardened = [];
  const signOnly = [];
  const noMitigation = [];
  const differences = [];

  for (let trial = 0; trial < trials; trial += 1) {
    const random = mulberry32(7429 + trial * 97);
    const crossings = 1000;
    let hardConflicts = 0;
    let signConflicts = 0;
    let noMitigationConflicts = 0;

    const demand = (settings.vehicleVolume / 100) * (settings.pedestrianVolume / 100);
    const speedFactor = 0.72 + settings.turnSpeed / 30;
    const yieldFactor = 1.25 - settings.yielding / 100;
    const truckFactor = 1 + settings.truckShare / 115;
    const base = clamp(0.006 + demand * speedFactor * yieldFactor * truckFactor * 0.045, 0.003, 0.12);
    const obstruction = settings.parkingRisk / 100;
    const signProbability = clamp(base * (1 + obstruction * 0.9), 0, 0.22);
    const hardProbability = clamp(base * (0.64 + obstruction * 0.05), 0, 0.16);
    const noMitigationProbability = clamp(base * (1.28 + obstruction * 1.05), 0, 0.28);

    for (let crossing = 0; crossing < crossings; crossing += 1) {
      const sharedShock = random();
      const vulnerability = 0.7 + random() * 0.6;
      if (sharedShock < hardProbability * vulnerability) hardConflicts += 1;
      if (sharedShock < signProbability * vulnerability) signConflicts += 1;
      if (sharedShock < noMitigationProbability * vulnerability) noMitigationConflicts += 1;
    }

    hardened.push(hardConflicts);
    signOnly.push(signConflicts);
    noMitigation.push(noMitigationConflicts);
    differences.push(noMitigationConflicts - hardConflicts);
  }

  const hardSummary = summarize(hardened);
  const signSummary = summarize(signOnly);
  const noMitigationSummary = summarize(noMitigation);
  const differenceSummary = summarize(differences);
  const reduction = noMitigationSummary.mean > 0
    ? (noMitigationSummary.mean - hardSummary.mean) / noMitigationSummary.mean * 100
    : 0;
  const margin = 1.96 * differenceSummary.standardError;

  self.postMessage({
    hardened: hardSummary.mean,
    signOnly: signSummary.mean,
    noMitigation: noMitigationSummary.mean,
    reduction,
    difference: differenceSummary.mean,
    lower: differenceSummary.mean - margin,
    upper: differenceSummary.mean + margin,
    trials,
  });
};
