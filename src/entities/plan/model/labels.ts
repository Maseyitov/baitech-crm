import type { BadgeTone } from "@/shared/ui";

export const planStatuses = [
  { code: "todo", label: "К выполнению" },
  { code: "review", label: "На проверке" },
  { code: "rework", label: "На исправлении" },
  { code: "accepted", label: "Принято" },
];

export const planTone: Record<string, BadgeTone> = {
  todo: "neutral",
  review: "info",
  rework: "bad",
  accepted: "ok",
};

export const planEventKinds = [
  { code: "submitted", label: "Выполнено" },
  { code: "resubmitted", label: "Исправлено" },
];

export const trialResults = [
  { code: "passed", label: "Принято" },
  { code: "failed", label: "Не принято" },
];

export const trialTone: Record<string, BadgeTone> = { passed: "ok", failed: "bad" };
