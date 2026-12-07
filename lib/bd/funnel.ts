import type { BdStage } from "./constants"

const cumulativeStages = {
  contacted: new Set<BdStage>(["contacted", "replied", "interested", "sample_sent", "scheduled", "published", "converted", "long_term"]),
  replied: new Set<BdStage>(["replied", "interested", "sample_sent", "scheduled", "published", "converted", "long_term"]),
  interested: new Set<BdStage>(["interested", "sample_sent", "scheduled", "published", "converted", "long_term"]),
  sampleSent: new Set<BdStage>(["sample_sent", "scheduled", "published", "converted", "long_term"]),
  scheduled: new Set<BdStage>(["scheduled", "published", "converted", "long_term"]),
  published: new Set<BdStage>(["published", "converted", "long_term"]),
  converted: new Set<BdStage>(["converted", "long_term"]),
}

function rate(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : Math.round((numerator / denominator) * 1000) / 10
}

export function calculateFunnel(statuses: string[]) {
  const stages = statuses as BdStage[]
  const counts = {
    target: stages.length,
    contacted: stages.filter((stage) => cumulativeStages.contacted.has(stage)).length,
    replied: stages.filter((stage) => cumulativeStages.replied.has(stage)).length,
    interested: stages.filter((stage) => cumulativeStages.interested.has(stage)).length,
    sampleSent: stages.filter((stage) => cumulativeStages.sampleSent.has(stage)).length,
    scheduled: stages.filter((stage) => cumulativeStages.scheduled.has(stage)).length,
    published: stages.filter((stage) => cumulativeStages.published.has(stage)).length,
    converted: stages.filter((stage) => cumulativeStages.converted.has(stage)).length,
  }
  return {
    counts,
    rates: {
      reply: rate(counts.replied, counts.contacted),
      interest: rate(counts.interested, counts.replied),
      publish: rate(counts.published, counts.interested),
      convert: rate(counts.converted, counts.published),
    },
  }
}
