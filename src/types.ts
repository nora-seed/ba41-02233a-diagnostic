export type PhaseId = "p0" | "p1" | "p2" | "p3" | "p4" | "p5";

export type StepKind = "measure" | "observe" | "action" | "choice";

export type StepStatus = "pending" | "passed" | "failed" | "skipped";

export type Variant = "dGPU" | "UMA" | "unknown";

export interface Phase {
  id: PhaseId;
  title: string;
  subtitle: string;
  color: string;
}

export interface MeasurementSpec {
  id: string;
  label: string;
  shortLabel: string;
  unit: "V" | "A" | "Ω" | "diyot";
  min?: number;
  max?: number;
  decimals: number;
  placeholder: string;
  hint: string;
  normal: string;
  danger?: string;
}

export interface ChoiceOption {
  value: string;
  label: string;
  tone?: "ok" | "bad" | "neutral";
}

export interface Step {
  id: string;
  phase: PhaseId;
  title: string;
  summary: string;
  kind: StepKind;
  analogy?: string;
  why: string;
  where: string;
  how: string;
  expected: string;
  passText: string;
  failText: string;
  safety?: string;
  expert?: string;
  markerIds?: string[];
  measurementIds?: string[];
  choices?: ChoiceOption[];
  choiceNext?: Record<string, string>;
  checklist?: string[];
  next: string;
  onFail?: string;
  branch?: boolean;
  retryStepId?: string;
  skipIfUMA?: boolean;
  skippable?: boolean;
  final?: boolean;
}

export interface Marker {
  id: string;
  view: "top" | "bottom" | "vrm";
  x: number;
  y: number;
  label: string;
  detail: string;
  stepIds: string[];
  tone?: "power" | "data" | "chip" | "connector";
}

export interface BoardView {
  id: "top" | "bottom" | "vrm";
  label: string;
  image: string;
  width: number;
  height: number;
  caption: string;
}

export interface Progress {
  version: 1;
  currentStepId: string;
  statuses: Record<string, StepStatus>;
  measurements: Record<string, number>;
  answers: Record<string, string>;
  variant: Variant;
  expertMode: boolean;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Diagnosis {
  id: string;
  title: string;
  confidence: "yüksek" | "orta" | "düşük";
  reason: string;
  action: string;
  evidence: string[];
}
