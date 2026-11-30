export const DEFAULT_CATEGORY = "Không phân loại";

const FAQ_KEY_PATTERN = /^[a-z0-9_]{1,30}$/;

export function parseFaqValue(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/** Mirrors the API cap (worker MAX_POSITION). */
export const MAX_FAQ_POSITION = 1000;

export function normalizePosition(value) {
  const position = Number(value);
  if (!Number.isInteger(position) || position < 1) return null;
  return position;
}

export function toFaqEntry(metafield) {
  const parsedValue = parseFaqValue(metafield?.value);
  return {
    ...metafield,
    parsedValue,
    position: normalizePosition(parsedValue.position),
  };
}

export function toFaqEntries(fieldData) {
  if (!Array.isArray(fieldData)) return [];
  return fieldData.filter(Boolean).map(toFaqEntry);
}

function compareFaqEntries(a, b) {
  const positionA = a.position ?? Number.POSITIVE_INFINITY;
  const positionB = b.position ?? Number.POSITIVE_INFINITY;
  if (positionA !== positionB) return positionA < positionB ? -1 : 1;
  return String(a.id ?? "").localeCompare(String(b.id ?? ""), "en", {
    numeric: true,
  });
}

export function sortFaqEntries(entries) {
  return [...entries].sort(compareFaqEntries);
}

export function groupFaqs(entries) {
  const groups = new Map();
  entries.forEach((entry) => {
    const category =
      String(entry.parsedValue?.categories ?? "").trim() || DEFAULT_CATEGORY;
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(entry);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "vi"))
    .map(([category, items]) => ({ category, items }));
}

export function maxFaqPosition(entries) {
  return entries.reduce(
    (max, entry) => (entry.position && entry.position > max ? entry.position : max),
    0
  );
}

export function nextFaqPosition(entries) {
  return maxFaqPosition(entries) + 1;
}

/**
 * Consecutive positions for a bulk create, truncated at the API cap so rows beyond it fail once,
 * upfront, instead of one rejected request each.
 */
export function bulkCreatePositions(entries, count, reserved = []) {
  const base = nextFaqPosition(entries);
  const used = new Set(
    (Array.isArray(reserved) ? reserved : [])
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value >= 1)
  );
  const positions = [];
  for (let candidate = base; candidate <= MAX_FAQ_POSITION && positions.length < count; candidate += 1) {
    if (!used.has(candidate)) positions.push(candidate);
  }
  return positions;
}

export function createFaqKey(now = Date.now(), random = Math.random) {
  const time = Math.max(0, Math.floor(now)).toString(36);
  const suffix = Math.floor(random() * 36 ** 6)
    .toString(36)
    .padStart(6, "0");
  return `faq_${time}_${suffix}`.slice(0, 30);
}

export function isCompliantFaqKey(key) {
  return typeof key === "string" && FAQ_KEY_PATTERN.test(key);
}

export function buildFaqPayload({
  type,
  objectid,
  metafieldid,
  key,
  question,
  answer,
  categories,
  position,
}) {
  const payload = {
    type,
    objectid: String(objectid ?? "0"),
    key,
    question: String(question ?? "").trim(),
    answer: String(answer ?? ""),
    categories: String(categories ?? "").trim(),
  };
  if (metafieldid) payload.metafieldid = metafieldid;
  // A legacy item without a position must not invent one on update: the worker keeps the stored value.
  const normalizedPosition = normalizePosition(position);
  if (normalizedPosition !== null) payload.position = normalizedPosition;
  return payload;
}

const DUPLICATE_SUFFIX = " (bản sao)";
const MAX_DUPLICATE_QUESTION_LENGTH = 500;

export function buildDuplicatePayload(entry, position, key = createFaqKey()) {
  const value = entry.parsedValue ?? parseFaqValue(entry.value);
  const base = String(value.question ?? "").trim();
  const capped = base
    .slice(0, MAX_DUPLICATE_QUESTION_LENGTH - DUPLICATE_SUFFIX.length)
    .trimEnd();
  return {
    type: entry.type,
    objectid: String(entry.objectid ?? "0"),
    key,
    question: `${capped}${DUPLICATE_SUFFIX}`,
    answer: value.answer ?? "",
    categories: value.categories ?? "",
    position: normalizePosition(position) ?? 1,
  };
}

/** Fields the answer dialog edits. Schema markup is automatic and not a merchant control. */
export function faqFormValues(entry) {
  const value = entry?.parsedValue ?? parseFaqValue(entry?.value);
  return {
    categories: value.categories ?? "",
    question: value.question ?? "",
    answer: value.answer ?? "",
  };
}

/**
 * TinyMCE rewrites what it is given (plain text becomes `<p>`, indentation and entity
 * encoding change), so the dialog adopts the editor's first render as the answer baseline:
 * an untouched FAQ stays clean and closing it never asks to discard changes.
 */
export function faqEditorBaseline(initial, editorContent) {
  return { ...initial, answer: String(editorContent ?? "") };
}

/**
 * The editor's normalised first render is only a dirty-check baseline. While the answer
 * still equals it, the merchant did not touch it, so saving must send back the stored
 * answer byte for byte instead of the editor's rewrite.
 */
export function faqAnswerToSave(answer, baselineAnswer, storedAnswer) {
  const current = String(answer ?? "");
  if (current === String(baselineAnswer ?? "")) return String(storedAnswer ?? "");
  return current;
}

/**
 * Dirtiness is a value comparison, so a failed validation or a reverted edit is not a change.
 */
export function isFaqFormDirty(initial, values) {
  if (String(values?.question ?? "") !== String(initial?.question ?? "")) return true;
  if (String(values?.categories ?? "") !== String(initial?.categories ?? "")) return true;
  if (String(values?.answer ?? "") !== String(initial?.answer ?? "")) return true;
  return false;
}

