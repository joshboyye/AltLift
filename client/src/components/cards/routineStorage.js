const ROUTINES = [];

const STORAGE_KEY = "altlift_routine_items";
const ROUTINE_NAMES_KEY = "altlift_routine_names";
const SELECTED_ROUTINE_KEY = "altlift_selected_routine";

export function readRoutineItems() {
  const savedItems = localStorage.getItem(STORAGE_KEY);
  return savedItems ? JSON.parse(savedItems) : {};
}

export function saveRoutineItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function readRoutineNames() {
  const savedNames = localStorage.getItem(ROUTINE_NAMES_KEY);
  if (!savedNames) return [...ROUTINES];

  const names = JSON.parse(savedNames);
  if (!Array.isArray(names) || names.some((name) => typeof name !== "string")) {
    throw new Error("Saved workout names are invalid.");
  }
  return names;
}

export function saveRoutineNames(names) {
  localStorage.setItem(ROUTINE_NAMES_KEY, JSON.stringify(names));
}

export function readSelectedRoutine() {
  return localStorage.getItem(SELECTED_ROUTINE_KEY) || ROUTINES[0];
}

export function saveSelectedRoutine(name) {
  if (name) localStorage.setItem(SELECTED_ROUTINE_KEY, name);
  else localStorage.removeItem(SELECTED_ROUTINE_KEY);
}

export function removeRoutineItems(routine) {
  const items = readRoutineItems();
  delete items[routine];
  saveRoutineItems(items);
}
