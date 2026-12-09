// Helpers for filtering swap alternatives by the user's equipment and movement preferences

// Older frontend names -> pattern names used on exercises in the backend
const PATTERN_ALIASES = {
  "Hip hinge": "Hinge",
  "Core control": "Core",
};

// Friendlier names shown to the user
const PATTERN_LABELS = {
  "Vertical push": "Overhead pressing",
  Hinge: "Hip hinge",
};

const EQUIPMENT_LABELS = {
  dumbbells: "Dumbbells",
  barbell: "Barbell",
  bench: "Bench",
  cable: "Cables",
  machine: "Machines",
  bodyweight: "Bodyweight",
  "ez bar": "EZ bar",
  kettlebell: "Kettlebell",
  "pull up bar": "Pull-up bar",
  "ab wheel": "Ab wheel",
  "resistance band": "Resistance band",
};

export function normalizePattern(pattern) {
  return PATTERN_ALIASES[pattern] || pattern;
}

export function patternLabel(pattern) {
  const name = normalizePattern(pattern);
  return PATTERN_LABELS[name] || name;
}

export function equipmentLabel(item) {
  return EQUIPMENT_LABELS[item] || item;
}

function listLabel(items, toLabel) {
  return [...new Set(items)].map(toLabel).join(", ");
}

// True if the user has every piece of equipment the exercise needs.
// If no equipment is saved yet, nothing is filtered out.
export function hasEquipmentFor(exercise, equipment) {
  if (!equipment?.length) return true;
  return (exercise.equipment || []).every((item) => equipment.includes(item));
}

// True if the exercise's movement pattern is one the user wants to avoid
export function isAvoided(exercise, avoidPatterns) {
  if (!avoidPatterns?.length) return false;
  const avoided = avoidPatterns.map(normalizePattern);
  return avoided.includes(normalizePattern(exercise.pattern));
}
