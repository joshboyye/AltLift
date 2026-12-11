// Saves the user's equipment and movement preferences in the browser for now.
// When the preferences backend is up, these two functions can call the API instead
// and nothing else has to change.
import { normalizePattern } from "./swapFilters.js";

const STORAGE_KEY = "altlift_preferences";

export const DEFAULT_PREFERENCES = {
  gymName: "My gym",
  equipment: [],
  avoidPatterns: [],
  movementPrefName: "",
  movementNotes: "",
};

function listOf(value) {
  return Array.isArray(value) ? value : [];
}

// The backend only accepts the pattern names used on exercises (e.g. "Hinge", not "Hip hinge")
function cleanPatterns(patterns) {
  return [...new Set(listOf(patterns).map(normalizePattern))];
}

export function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      equipment: listOf(saved.equipment),
      avoidPatterns: cleanPatterns(saved.avoidPatterns),
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

// Saves only the fields passed in, e.g. { equipment } or { avoidPatterns }
export function savePreferences(updates) {
  const next = { ...readPreferences(), ...updates };
  next.avoidPatterns = cleanPatterns(next.avoidPatterns);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
