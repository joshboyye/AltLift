// Saved exercises are stored on the user's account through /api/saved-exercises.
// When nobody is logged in they're kept in the browser instead.
import { API_BASE_URL, getAuthHeaders } from "../../api.js";

const STORAGE_KEY = "altlift_saved_exercises";
const SAVED_URL = `${API_BASE_URL}/api/saved-exercises`;

export function exerciseKey(exercise) {
  return exercise?._id || exercise?.identifier;
}

// Ids of the saved exercises, as last loaded in this browser
export function readSavedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function writeSavedIds(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
}

async function readJson(response, fallbackMessage) {
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || fallbackMessage);
  return result;
}

// Returns the full saved exercise objects
export async function loadSavedExercises() {
  const headers = getAuthHeaders();

  if (headers.Authorization) {
    const response = await fetch(SAVED_URL, { headers });
    const result = await readJson(response, "Could not load saved exercises.");
    const exercises = Array.isArray(result?.data) ? result.data : [];
    writeSavedIds(exercises.map(exerciseKey));
    return exercises;
  }

  const ids = readSavedIds();
  if (!ids.length) return [];
  const response = await fetch(`${API_BASE_URL}/api/exercises`);
  const result = await readJson(response, "Could not load exercises.");
  return (result?.data || []).filter((exercise) =>
    ids.includes(exerciseKey(exercise)),
  );
}

// Saves or unsaves one exercise, returns the updated list of ids
export async function setExerciseSaved(exercise, shouldSave) {
  const id = exerciseKey(exercise);
  const headers = getAuthHeaders();

  if (headers.Authorization && exercise?._id) {
    const response = await fetch(`${SAVED_URL}/${exercise._id}`, {
      method: shouldSave ? "POST" : "DELETE",
      headers,
    });
    await readJson(
      response,
      shouldSave ? "Could not save exercise." : "Could not remove exercise.",
    );
  }

  const ids = readSavedIds().filter((savedId) => savedId !== id);
  if (shouldSave) ids.push(id);
  writeSavedIds(ids);
  return ids;
}
