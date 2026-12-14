import { useEffect, useState } from "react";
import {
  exerciseKey,
  loadSavedExercises,
  readSavedIds,
  setExerciseSaved,
} from "../cards/savedExerciseStorage.js";
import "./ExerciseLibrary.css";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import ExerciseCard from "../cards/ExerciseCard.jsx";
import { readPreferences } from "../cards/preferenceStorage.js";
import { preferenceConflicts } from "../cards/swapFilters.js";
import { API_BASE_URL } from "../../api.js";
import "../cards/ExerciseCard.css";
import {
  readRoutineNames,
  readRoutineItems,
  readSelectedRoutine,
  saveRoutineItems,
  saveSelectedRoutine,
} from "../cards/routineStorage.js";
//muscle list
const MUSCLES = [
  "All muscles",
  "Chest",
  "Lats",
  "Upper back",
  "Lower back",
  "Biceps",
  "Triceps",
  "Forearms",
  "Front delts",
  "Side delts",
  "Rear delts",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Abs",
  "Obliques",
  "Adductors",
  "Hip flexors",
  "Traps",
];

export default function ExerciseLibrary() {
  //filter and ui selection state
  const [selectedMuscle, setSelectedMuscle] = useState("All muscles"); //select muscle
  const [searchQuery, setSearchQuery] = useState(""); //search term
  const [favoritesOnly, setFavoritesOnly] = useState(false); //only show hearted exercises
  const [routineNames] = useState(readRoutineNames);
  const [selectedSession, setSelectedSession] = useState(readSelectedRoutine);
  const [routineItems, setRoutineItems] = useState(readRoutineItems);
  const [savedIds, setSavedIds] = useState(readSavedIds); //exercises the user saved
  const [saveError, setSaveError] = useState(""); //if saving fails
  //API data & req status state
  const [exercises, setExercises] = useState([]); //exercise list from backend
  const [isLoading, setIsLoading] = useState(true); //bool state for loading backend response
  const [loadError, setLoadError] = useState(""); //if fetch fails, set loading error
  const [preferences] = useState(readPreferences); //saved equipment + movements to avoid

  //fetch exercise list from backend
  useEffect(() => {
    //abort network request if user leaves mid fetch
    const controller = new AbortController();

    async function loadExercises() {
      try {
        //req exercises from backend api endpoint
        const response = await fetch(`${API_BASE_URL}/api/exercises`, {
          signal: controller.signal,
        });
        const result = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            result?.message || `Failed to load exercises (${response.status}).`,
          );
        }
        if (!Array.isArray(result?.data)) {
          throw new Error("The exercise API returned an invalid response.");
        }

        setExercises(result.data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error ? error.message : "Failed to load exercises.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadExercises();
    return () => controller.abort();
  }, []);
  //load which exercises the user already saved
  useEffect(() => {
    loadSavedExercises()
      .then((saved) => setSavedIds(saved.map(exerciseKey)))
      .catch(() => {});
  }, []);

  //heart button: save or unsave, and undo it if the request fails
  async function toggleSaved(exercise) {
    const id = exerciseKey(exercise);
    const shouldSave = !savedIds.includes(id);
    setSaveError("");
    setSavedIds((ids) =>
      shouldSave ? [...ids, id] : ids.filter((savedId) => savedId !== id),
    );
    try {
      setSavedIds(await setExerciseSaved(exercise, shouldSave));
    } catch (error) {
      setSavedIds(readSavedIds());
      setSaveError(error.message);
    }
  }

  //filter by selected muscle group/search keyword
  const searchTerm = searchQuery.trim().toLowerCase(); //trim whitespace, convert to lowercase
  const filteredExercises = exercises.filter((exercise) => {
    const primaryMuscles = Array.isArray(exercise.primaryMuscles)
      ? exercise.primaryMuscles
      : [];
    const secondaryMuscles = Array.isArray(exercise.secondaryMuscles)
      ? exercise.secondaryMuscles
      : [];
    const equipment = Array.isArray(exercise.equipment)
      ? exercise.equipment
      : [];

    const selectedMuscleValue = selectedMuscle.toLowerCase();
    const matchesMuscle =
      selectedMuscle === "All muscles" ||
      primaryMuscles.includes(selectedMuscleValue) ||
      secondaryMuscles.includes(selectedMuscleValue);

    const searchableText = [
      exercise.name,
      exercise.pattern,
      exercise.description,
      ...primaryMuscles,
      ...secondaryMuscles,
      ...equipment,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesFavorites =
      !favoritesOnly || savedIds.includes(exerciseKey(exercise));

    return (
      matchesMuscle && matchesFavorites && searchableText.includes(searchTerm)
    );
  });
  function addExerciseToRoutine(exercise) {
    const updatedItems = {
      ...routineItems,
      [selectedSession]: [
        ...(routineItems[selectedSession] || []),
        {
          id: crypto.randomUUID(),
          exercise,
          sets: "3",
          reps: "10",
        },
      ],
    };
    saveRoutineItems(updatedItems);
    setRoutineItems(updatedItems);
    window.alert("Successfully added!");
  }

  return (
    <div className="tf-shell">
      <TrainingSidebar activePage="exercise-library" />
      <main className="tf-main">
        <div className="exercise-library-page">
          <div className="exercise-library-header">
            <h1 className="exercise-library-title page-slogan">
              Exercise library
            </h1>
            <p className="exercise-library-subtitle">
              Browse available exercises and filter by muscle, favorites or
              search term.
            </p>
          </div>

          <div className="filter-field">
            <div className="search-box">
              <label className="tf-field">Search for exercises </label>

              <input
                id="search-exercises"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exercises.."
              />
            </div>

            <div className="muscle-dropdown">
              <label className="tf-field">Group by </label>

              <select
                id="filter-muscle"
                value={selectedMuscle}
                onChange={(e) => setSelectedMuscle(e.target.value)}
              >
                {MUSCLES.map((muscle) => (
                  <option key={muscle} value={muscle}>
                    {muscle}
                  </option>
                ))}
              </select>
            </div>

            <div className="favorites-toggle">
              <button
                id="filter-favorites"
                type="button"
                className={`favorite-button ${favoritesOnly ? "is-favorite" : ""}`}
                aria-pressed={favoritesOnly}
                aria-label="Show favorites only"
                onClick={() => setFavoritesOnly((value) => !value)}
              >
                <svg
                  className="favorite-icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
                </svg>
              </button>
            </div>

            <div className="session-dropdown">
              <label className="tf-field" htmlFor="filter-session">
                Add to
              </label>
              <select
                id="filter-session"
                value={selectedSession}
                onChange={(event) => {
                  setSelectedSession(event.target.value);
                  saveSelectedRoutine(event.target.value);
                }}
              >
                {routineNames.map((routine) => (
                  <option key={routine} value={routine}>
                    {routine}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <section className="exercise-catalog" aria-label="Exercise catalog">
            {isLoading ? (
              <p className="exercise-catalog-state" role="status">
                Loading exercises...
              </p>
            ) : loadError ? (
              <p className="exercise-catalog-state error" role="alert">
                Could not load the exercise library: {loadError}
              </p>
            ) : filteredExercises.length > 0 ? (
              <>
                {saveError && (
                  <p className="exercise-catalog-state error" role="alert">
                    {saveError}
                  </p>
                )}
                <p className="exercise-catalog-count">
                  {filteredExercises.length}{" "}
                  {filteredExercises.length === 1 ? "exercise" : "exercises"}
                </p>
                <div className="exercise-card-grid">
                  {filteredExercises.map((exercise) => (
                    <ExerciseCard
                      key={exercise._id || exercise.identifier}
                      exercise={exercise}
                      conflicts={preferenceConflicts(exercise, preferences)}
                      isAddDisabled={!routineNames.length}
                      onAddExercise={addExerciseToRoutine}
                      isFavorite={savedIds.includes(exerciseKey(exercise))}
                      onToggleFavorite={toggleSaved}
                    />
                  ))}
                </div>
              </>
            ) : exercises.length === 0 ? (
              <p className="exercise-catalog-state">
                The exercise library is empty.
              </p>
            ) : favoritesOnly && savedIds.length === 0 ? (
              <p className="exercise-catalog-state">
                No favorites yet. Tap the heart on an exercise to add it here.
              </p>
            ) : (
              <p className="exercise-catalog-state">
                No exercises match those filters.
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
