// Training rules shared by the workout, equipment, preference, and saved-program screens.
import {
  defaultProfile,
  isProfile,
  isWorkout,
  exerciseById,
  buildWorkout,
  alternativesFor,
} from "./workoutData.js";

// The localStorage entry used for this version of the training data.
export const storageKey = "altlift-training-v2";
// Movement-pattern names that can be excluded by the preference checkboxes.
export const movementOptions = [
  "Vertical push",
  "Lunge",
  "Squat",
  "Hip hinge",
  "Horizontal push",
  "Horizontal pull",
  "Vertical pull",
  "Carry",
  "Core",
  "Isolation",
];
// Default data shape for a new visitor: profile, gym, exclusions, saved programs, history, and active workout.
export const initialTraining = {
  profile: {
    ...defaultProfile,
    name: "",
    weight: "",
    height: "",
    sex: "Prefer not to say",
    sessions: "3",
  },
  gymName: "My gym",
  flags: { name: "", notes: "", patterns: [] },
  programs: [],
  history: [],
  active: null,
};

// Check the shape of loaded browser data before the UI relies on it. This does not authenticate a user.
export function isTraining(value) {
  return (
    !!value &&
    isProfile(value.profile) &&
    ["name", "weight", "height", "sex", "sessions"].every(
      (key) => typeof value.profile[key] === "string",
    ) &&
    typeof value.gymName === "string" &&
    !!value.flags &&
    typeof value.flags.name === "string" &&
    typeof value.flags.notes === "string" &&
    Array.isArray(value.flags.patterns) &&
    value.flags.patterns.every((p) => movementOptions.includes(p)) &&
    Array.isArray(value.programs) &&
    value.programs.every(isWorkout) &&
    (value.active === null || isWorkout(value.active)) &&
    Array.isArray(value.history) &&
    value.history.every(
      (h) =>
        typeof h.id === "string" &&
        typeof h.title === "string" &&
        typeof h.date === "string" &&
        Number.isInteger(h.completed),
    )
  );
}

// Allow an exercise only when its equipment and experience level fit and its movement is not excluded.
export function allowedExercise(exercise, profile, flags) {
  return (
    !!exercise &&
    !flags.patterns.includes(exercise.pattern) &&
    exercise.equipment.every((id) => profile.equipment.includes(id)) &&
    (profile.experience === "intermediate" || exercise.level === "beginner")
  );
}

// Generate a local sample plan, then remove exercises blocked by movement preferences.
export function createLocalWorkout(profile, flags) {
  const workout = buildWorkout(profile);
  return {
    ...workout,
    items: workout.items.filter((item) =>
      allowedExercise(exerciseById(item.exerciseId), profile, flags),
    ),
  };
}

// Filter same-pattern alternatives by saved preferences and remove exercises already in the workout.
export function eligibleSwaps(workout, exerciseId, profile, flags) {
  return alternativesFor(
    exerciseId,
    profile.equipment,
    profile.experience,
  ).filter(
    (exercise) =>
      allowedExercise(exercise, profile, flags) &&
      !workout.items.some((item) => item.exerciseId === exercise.id),
  );
}

// Return existing workout items that conflict with the current setup so the UI can explain the problem.
export function blockedItems(workout, profile, flags) {
  return workout.items.filter(
    (item) => !allowedExercise(exerciseById(item.exerciseId), profile, flags),
  );
}
