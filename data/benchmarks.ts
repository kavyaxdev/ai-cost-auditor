// Benchmark heuristics for "spend per developer" by team size cohort
// These are conservative, coarse-grained benchmarks intended as a conversation starter.
// Replace with cited industry data when available.
export const benchmarks = [
  { maxTeam: 5, avgPerDev: 50 },
  { maxTeam: 20, avgPerDev: 150 },
  { maxTeam: 100, avgPerDev: 300 },
  { maxTeam: Infinity, avgPerDev: 500 },
];

export function getBenchmarkForTeam(teamSize: number) {
  for (const b of benchmarks) {
    if (teamSize <= b.maxTeam) return b;
  }
  return benchmarks[benchmarks.length - 1];
}
