// Equipment and movements to avoid are saved to the user's account through /api/preferences.
// A copy is kept in the browser so every page can read it right away, and so it still
// works when nobody is logged in. Gym name and movement notes only live in the browser.
import { API_BASE_URL, getAuthHeaders } from "../../api.js";
import { normalizePattern } from "./swapFilters.js";

const STORAGE_KEY = "altlift_preferences";
const PREFERENCES_URL = `${API_BASE_URL}/api/preferences`;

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

function writeCache(updates) {
  const next = { ...readPreferences(), ...updates };
  next.avoidPatterns = cleanPatterns(next.avoidPatterns);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

// Pulls the logged-in user's preferences from the backend into the browser copy.
// Logged out or offline, it just returns what the browser already has.
export async function syncPreferences() {
  const headers = getAuthHeaders();
  if (!headers.Authorization) return readPreferences();

  try {
    const response = await fetch(PREFERENCES_URL, { headers });
    if (!response.ok) return readPreferences();
    const result = await response.json();
    return writeCache({
      equipment: listOf(result?.equipment),
      avoidPatterns: listOf(result?.avoidPatterns),
    });
  } catch {
    return readPreferences();
  }
}

// Saves only the fields passed in, e.g. { equipment } or { avoidPatterns }.
// Logged in, equipment and avoided movements are also saved to the account.
// Throws if the backend rejects the save, so the page can show the error.
export async function savePreferences(updates) {
  const next = writeCache(updates);
  const headers = getAuthHeaders();
  if (!headers.Authorization) return next;

  const response = await fetch(PREFERENCES_URL, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      equipment: next.equipment,
      avoidPatterns: next.avoidPatterns,
    }),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(
      result?.error || result?.message || "Could not save your preferences.",
    );
  }
  return next;
}
