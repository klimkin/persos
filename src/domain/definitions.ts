import { uniqueId } from "./ids";
import { CURRENT_SCHEMA_VERSION } from "../storage/migrations";

export interface BucketDefinition {
  id: string;
  displayName: string;
  kind: "scored" | "derived";
  order: number;
  description?: string;
  metricIds: string[];
  rootCauseIds: string[];
  derivedRule?: string;
}

export interface MetricDefinition {
  id: string;
  bucketId: string;
  displayName: string;
  hint: string;
  order: number;
  minScore: 1;
  maxScore: 5;
  signalIds: string[];
  isComposite: boolean;
}

export interface SignalDefinition {
  id: string;
  metricId: string;
  displayName: string;
  description?: string;
  order: number;
  rootCauseIds: string[];
}

export interface RootCauseDefinition {
  id: string;
  bucketId: string;
  displayName: string;
  description?: string;
  signalIds: string[];
}

export interface DefinitionRegistry {
  schemaVersion: string;
  definitionVersion: number;
  dailyNotesFolder: string;
  interventionsFolder: string;
  signalThreshold: number;
  buckets: BucketDefinition[];
  metrics: MetricDefinition[];
  signals: SignalDefinition[];
  rootCauses: RootCauseDefinition[];
}

interface DefaultBucketSeed {
  id: string;
  displayName: string;
  kind?: "scored" | "derived";
  metrics?: Array<{
    id: string;
    displayName: string;
    hint: string;
    signals?: string[];
  }>;
  rootCauses: string[];
  derivedRule?: string;
}

const DEFAULT_BUCKETS: DefaultBucketSeed[] = [
  {
    id: "recovery-bound",
    displayName: "Recovery-bound",
    metrics: [
      {
        id: "sleep-quality",
        displayName: "Sleep Quality",
        hint: "How restorative was last night's sleep?",
        signals: [
          "non-restorative-sleep",
          "afternoon-crash",
          "late-caffeine-dependence",
          "high-sleep-latency",
          "frequent-wakeups"
        ]
      },
      {
        id: "sleep-duration",
        displayName: "Sleep Duration",
        hint: "Did you get enough hours of sleep?",
        signals: [
          "slept-under-target-hours",
          "woke-too-early",
          "bedtime-drifted-late",
          "not-enough-time-in-bed",
          "shortened-by-schedule"
        ]
      },
      {
        id: "sleep-regularity",
        displayName: "Sleep Regularity",
        hint: "Did you go to bed and wake up at your usual time?",
        signals: [
          "bedtime-much-later-than-usual",
          "wake-time-much-later-than-usual",
          "inconsistent-sleep-window",
          "social-schedule-disruption",
          "travel-time-shift"
        ]
      },
      {
        id: "energy-stability",
        displayName: "Energy Stability",
        hint: "How stable was your energy throughout the day?",
        signals: [
          "morning-grogginess",
          "energy-spike-then-drop",
          "needed-caffeine-to-function",
          "low-stamina-all-day",
          "afternoon-crash"
        ]
      }
    ],
    rootCauses: [
      "insufficient-duration",
      "poor-continuity",
      "circadian-mismatch",
      "late-stimulation"
    ]
  },
  {
    id: "load-bound",
    displayName: "Load-bound",
    metrics: [
      {
        id: "physical-recovery",
        displayName: "Physical Recovery",
        hint: "How recovered do your body and muscles feel?",
        signals: [
          "soreness-accumulation",
          "performance-drop-in-training",
          "motivation-drop",
          "frequent-minor-illness-or-injury",
          "weekend-collapse"
        ]
      },
      {
        id: "training-quality",
        displayName: "Training Quality",
        hint: "Rate your exercise quality today.",
        signals: [
          "cut-session-short",
          "poor-output-performance",
          "poor-coordination-form",
          "unusually-hard-at-normal-load",
          "could-not-hit-planned-work"
        ]
      },
      {
        id: "training-load",
        displayName: "Training Load",
        hint: "Was the training volume appropriate?",
        signals: [
          "too-much-intensity",
          "too-much-volume",
          "too-little-movement",
          "stacked-hard-days",
          "no-recovery-day"
        ]
      },
      {
        id: "motivation",
        displayName: "Motivation",
        hint: "How driven and motivated did you feel today?",
        signals: [
          "dread-before-training",
          "procrastinated-start",
          "mentally-flat",
          "low-drive-outside-training",
          "needed-force-to-begin"
        ]
      }
    ],
    rootCauses: [
      "too-much-training-intensity",
      "too-little-low-intensity-movement",
      "insufficient-deloads"
    ]
  },
  {
    id: "stress-bound",
    displayName: "Stress-bound",
    metrics: [
      {
        id: "stress-level",
        displayName: "Stress Level",
        hint: "How calm and in-control did you feel?",
        signals: [
          "wired-but-tired-feeling",
          "rumination-looping-thoughts",
          "poor-downshift-at-night",
          "elevated-resting-hr-or-bp",
          "irritability-short-fuse"
        ]
      },
      {
        id: "focus-clarity",
        displayName: "Focus & Clarity",
        hint: "How sharp was your concentration and thinking?",
        signals: [
          "brain-fog",
          "distractible",
          "slow-thinking",
          "trouble-finishing-tasks",
          "poor-memory-recall"
        ]
      },
      {
        id: "mood-patience",
        displayName: "Mood & Patience",
        hint: "How positive and patient were you today?",
        signals: [
          "irritable",
          "low-frustration-tolerance",
          "emotionally-flat",
          "unusually-negative-outlook",
          "reactive-to-small-things"
        ]
      },
      {
        id: "rumination",
        displayName: "Rumination",
        hint: "How free from racing or looping thoughts were you?",
        signals: [
          "looping-thoughts",
          "replaying-conversations",
          "future-worry",
          "could-not-turn-mind-off",
          "compulsive-overanalysis"
        ]
      },
      {
        id: "wind-down",
        displayName: "Wind-Down",
        hint: "How well did you decompress in the evening?",
        signals: [
          "screen-overstimulation-late",
          "hard-to-stop-working",
          "no-decompression-window",
          "tension-stayed-high-into-evening",
          "bedtime-routine-broke-down"
        ]
      }
    ],
    rootCauses: [
      "chronic-sympathetic-activation",
      "insufficient-decompression",
      "cognitive-fragmentation"
    ]
  },
  {
    id: "fuel-bound",
    displayName: "Fuel-bound",
    metrics: [
      {
        id: "nutrition-quality",
        displayName: "Nutrition Quality",
        hint: "How well did you eat today?",
        signals: [
          "low-energy-around-training",
          "cravings-compulsive-eating",
          "shakiness-lightheadedness",
          "rebound-hunger",
          "poor-recovery-despite-adequate-sleep"
        ]
      },
      {
        id: "hydration",
        displayName: "Hydration",
        hint: "Did you drink enough water?",
        signals: [
          "dark-urine",
          "dry-mouth",
          "headache-likely-from-dehydration",
          "unusually-thirsty",
          "felt-better-after-fluids"
        ]
      },
      {
        id: "appetite-stability",
        displayName: "Appetite Stability",
        hint: "How stable was your appetite?",
        signals: [
          "rebound-hunger",
          "no-appetite-until-too-late",
          "cravings-compulsive-eating",
          "shakiness-between-meals",
          "appetite-swung-wildly"
        ]
      }
    ],
    rootCauses: [
      "low-protein",
      "mistimed-carbs",
      "dehydration",
      "micronutrient-deficiency"
    ]
  },
  {
    id: "fault-bound",
    displayName: "Fault-bound",
    metrics: [
      {
        id: "soreness-pain",
        displayName: "Soreness / Pain",
        hint: "How free from pain or discomfort were you?",
        signals: [
          "persistent-fatigue-despite-good-discipline",
          "major-change-from-prior-baseline",
          "dyspnea-or-chest-symptoms",
          "snoring-apnea-signs",
          "anemia-like-symptoms"
        ]
      },
      {
        id: "symptoms-illness",
        displayName: "Symptoms / Illness",
        hint: "How free from illness signs were you?",
        signals: [
          "sore-throat",
          "congestion",
          "feverish-chills",
          "gi-upset",
          "swollen-glands-fatigue"
        ]
      },
      {
        id: "medication-effects",
        displayName: "Medication Effects",
        hint: "How free from medication side effects were you?",
        signals: [
          "daytime-drowsiness",
          "nausea",
          "dizziness",
          "appetite-disruption",
          "sleep-disruption"
        ]
      }
    ],
    rootCauses: [
      "sleep-apnea",
      "anemia-iron-issues",
      "endocrine-issues",
      "medication-effects",
      "pain-chronic-inflammation"
    ]
  },
  {
    id: "recovery-pipeline-bound",
    displayName: "Recovery-Pipeline-bound",
    kind: "derived",
    metrics: [],
    rootCauses: ["recovery-pipeline-capacity-exceeded"],
    derivedRule: "all scored buckets average >= 3 and overall wellbeing <= 2"
  }
];

const COMPOSITE_METRIC = {
  id: "overall-wellbeing",
  displayName: "Overall Wellbeing",
  hint: "Overall, how do you rate today?"
};

function buildDefaultRegistry(): DefinitionRegistry {
  const buckets: BucketDefinition[] = [];
  const metrics: MetricDefinition[] = [];
  const signals: SignalDefinition[] = [];
  const rootCauses: RootCauseDefinition[] = [];

  DEFAULT_BUCKETS.forEach((bucketSeed, bucketIndex) => {
    const bucketMetricIds: string[] = [];
    const bucketRootCauseIds: string[] = [];

    (bucketSeed.metrics ?? []).forEach((metricSeed, metricIndex) => {
      const signalIds: string[] = [];
      (metricSeed.signals ?? []).forEach((signalSeed, signalIndex) => {
        const rootCauseIds = bucketSeed.rootCauses.slice(0, 2);
        signals.push({
          id: signalSeed,
          metricId: metricSeed.id,
          displayName: signalSeed.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          order: signalIndex,
          rootCauseIds
        });
        signalIds.push(signalSeed);
      });

      metrics.push({
        id: metricSeed.id,
        bucketId: bucketSeed.id,
        displayName: metricSeed.displayName,
        hint: metricSeed.hint,
        order: metricIndex,
        minScore: 1,
        maxScore: 5,
        signalIds,
        isComposite: false
      });
      bucketMetricIds.push(metricSeed.id);
    });

    bucketSeed.rootCauses.forEach((rootCauseId) => {
      rootCauses.push({
        id: rootCauseId,
        bucketId: bucketSeed.id,
        displayName: rootCauseId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        signalIds: signals.filter((signal) => signal.metricId && bucketMetricIds.includes(signal.metricId)).map((signal) => signal.id)
      });
      bucketRootCauseIds.push(rootCauseId);
    });

    buckets.push({
      id: bucketSeed.id,
      displayName: bucketSeed.displayName,
      kind: bucketSeed.kind ?? "scored",
      order: bucketIndex,
      metricIds: bucketMetricIds,
      rootCauseIds: bucketRootCauseIds,
      derivedRule: bucketSeed.derivedRule
    });
  });

  metrics.push({
    id: COMPOSITE_METRIC.id,
    bucketId: "recovery-pipeline-bound",
    displayName: COMPOSITE_METRIC.displayName,
    hint: COMPOSITE_METRIC.hint,
    order: 999,
    minScore: 1,
    maxScore: 5,
    signalIds: [],
    isComposite: true
  });

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    definitionVersion: 1,
    dailyNotesFolder: "PersOS/daily",
    interventionsFolder: "PersOS/interventions",
    signalThreshold: 2,
    buckets,
    metrics,
    signals,
    rootCauses
  };
}

export const DEFAULT_REGISTRY: DefinitionRegistry = buildDefaultRegistry();

export function cloneRegistry(registry: DefinitionRegistry): DefinitionRegistry {
  return JSON.parse(JSON.stringify(registry)) as DefinitionRegistry;
}

export function metricMap(registry: DefinitionRegistry): Map<string, MetricDefinition> {
  return new Map(registry.metrics.map((metric) => [metric.id, metric]));
}

export function signalMap(registry: DefinitionRegistry): Map<string, SignalDefinition> {
  return new Map(registry.signals.map((signal) => [signal.id, signal]));
}

export function bucketMap(registry: DefinitionRegistry): Map<string, BucketDefinition> {
  return new Map(registry.buckets.map((bucket) => [bucket.id, bucket]));
}

export function metricsForBucket(registry: DefinitionRegistry, bucketId: string): MetricDefinition[] {
  return registry.metrics
    .filter((metric) => metric.bucketId === bucketId)
    .sort((left, right) => left.order - right.order);
}

export function orderedCheckinMetrics(registry: DefinitionRegistry): MetricDefinition[] {
  const bucketOrder = [...registry.buckets].sort((left, right) => left.order - right.order);
  const metrics: MetricDefinition[] = [];

  for (const bucket of bucketOrder) {
    if (bucket.kind === "derived") {
      continue;
    }
    metrics.push(...metricsForBucket(registry, bucket.id).filter((metric) => !metric.isComposite));
  }

  const compositeMetrics = registry.metrics
    .filter((metric) => metric.isComposite)
    .sort((left, right) => left.order - right.order);
  metrics.push(...compositeMetrics);

  return metrics;
}

export function signalsForMetric(registry: DefinitionRegistry, metricId: string): SignalDefinition[] {
  return registry.signals
    .filter((signal) => signal.metricId === metricId)
    .sort((left, right) => left.order - right.order);
}

export function rootCausesBySignal(registry: DefinitionRegistry, signalId: string): string[] {
  return registry.rootCauses
    .filter((rootCause) => rootCause.signalIds.includes(signalId))
    .map((rootCause) => rootCause.id);
}

export function upsertMetric(
  registry: DefinitionRegistry,
  bucketId: string,
  partial: Partial<MetricDefinition> & Pick<MetricDefinition, "displayName" | "hint">
): DefinitionRegistry {
  const next = cloneRegistry(registry);
  const metricId = partial.id ?? uniqueId(partial.displayName, next.metrics.map((metric) => metric.id));
  const existing = next.metrics.find((metric) => metric.id === metricId);
  const bucketMetrics = next.metrics.filter((metric) => metric.bucketId === bucketId);

  if (existing) {
    existing.displayName = partial.displayName;
    existing.hint = partial.hint;
  } else {
    next.metrics.push({
      id: metricId,
      bucketId,
      displayName: partial.displayName,
      hint: partial.hint,
      order: bucketMetrics.length,
      minScore: 1,
      maxScore: 5,
      signalIds: [],
      isComposite: false
    });
    const bucket = next.buckets.find((item) => item.id === bucketId);
    bucket?.metricIds.push(metricId);
  }

  next.definitionVersion += 1;
  return next;
}
