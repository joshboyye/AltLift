// Saves the user's equipment and movement preferences in the browser for now.
// When the preferences backend is up, these two functions can call the API instead
// and nothing else has to change.

const STORAGE_KEY = "altlift_preferences";

export const DEFAULT_PREFERENCES = {
  gymName: "My gym",
  equipment: [],
  avoidPatterns: [],
  movementPrefName: "",
  movementNotes: "",
};

export function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      equipment: Array.isArray(saved.equipment) ? saved.equipment : [],
      avoidPatterns: Array.isArray(saved.avoidPatterns)
        ? saved.avoidPatterns
        : [],
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

// Saves only the fields passed in, e.g. { equipment } or { avoidPatterns }
export function savePreferences(updates) {
  const next = { ...readPreferences(), ...updates };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
