import { useEffect, useState } from "react";
import { API_BASE_URL, getAuthHeaders } from "../../api.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import WorkoutRoutineCard from "../cards/WorkoutRoutineCard.jsx";
import {
  readRoutineItems,
  readRoutineNames,
  readSelectedRoutine,
  removeRoutineItems,
  saveRoutineItems,
  saveRoutineNames,
  saveSelectedRoutine,
} from "../cards/routineStorage.js";
import "./WorkoutPage.css";

export default function WorkoutPage() {
  //For log button
  const [logError, setLogError] = useState("");
  const [logMessage, setLogMessage] = useState("");
  //Load saved workout data from this browser
  const [routineNames, setRoutineNames] = useState(readRoutineNames);
  const [routineItems, setRoutineItems] = useState(readRoutineItems);
  //Selection
  const [selectedRoutine, setSelectedRoutine] = useState(readSelectedRoutine);

  //Modify exercises
  const [routineExercises, setRoutineExercises] = useState([]);
  const [deleteRoutineMessage, setDeleteRoutineMessage] = useState("");

  //Add title
  const [newTitle, setNewTitle] = useState("");

  //Rename Title
  const [renameTitle, setRenameTitle] = useState("");

  //Rename form
  const [showRename, setShowRename] = useState(false);
  //Error message
  const [routineExerciseError, setRoutineExerciseError] = useState("");
  const [formError, setFormError] = useState("");
  const [renameError, setRenameError] = useState("");

  //Use the saved selection, or the first workout if it is no longer available
  const activeRoutine = routineNames.includes(selectedRoutine)
    ? selectedRoutine
    : routineNames[0] || "";
  const selectedRoutineItems = routineItems[activeRoutine] || [];

  useEffect(() => {
    document.title = `My workouts \u2014 AltLift`;
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    //Load exercises to be searched and added to a workout
    async function loadExercises() {
      try {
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

        setRoutineExercises(result.data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setRoutineExerciseError(
          error instanceof Error ? error.message : "Failed to load exercises.",
        );
      }
    }

    loadExercises();
    return () => controller.abort();
  }, []);
  //load routines
  useEffect(() => {
    async function loadRoutines() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/workouts`, {
          headers: getAuthHeaders(),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(data)) return;

        const items = {};
        data.forEach((r) => {
          items[r.routineName] = r.exercises.map((e) => ({
            id: e._id,
            exercise: e.exercise,
            sets: String(e.sets),
            reps: String(e.reps),
          }));
        });

        const names = [
          ...new Set([...routineNames, ...data.map((r) => r.routineName)]),
        ];
        saveRoutineNames(names);
        setRoutineNames(names);
        saveUpdatedItems({ ...items, ...routineItems });
      } catch (error) {
        console.error("Failed to load routines:", error);
      }
    }
    loadRoutines();
  }, []);

  //Save workout names in local storage and update the page
  function updateRoutines(nextRoutines) {
    saveRoutineNames(nextRoutines);
    setRoutineNames(nextRoutines);
  }
  //Save the selected workout so it stays selected after a refresh
  function selectRoutine(name) {
    saveSelectedRoutine(name);
    setSelectedRoutine(name);
  }
  //Checking new workout title for uniqueness
  function addWorkout(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      setFormError("Enter a workout title.");
      return;
    }
    if (
      routineNames.some(
        (routine) => routine.toLowerCase() === title.toLowerCase(),
      )
    ) {
      setFormError("Error! Title already used.");
      return;
    }
    updateRoutines([...routineNames, title]);
    selectRoutine(title);
    setDeleteRoutineMessage("");
    setNewTitle("");
    setFormError("");
  }

  //Remove a workout routine
  async function deleteSelectedRoutine() {
    if (!activeRoutine) return;
    const routineToDelete = activeRoutine;

    const remainingRoutines = routineNames.filter(
      (routine) => routine !== routineToDelete,
    );

    updateRoutines(remainingRoutines);
    removeRoutineItems(routineToDelete);
    setRoutineItems(readRoutineItems());
    selectRoutine(remainingRoutines[0] || "");
    setDeleteRoutineMessage(remainingRoutines.length ? routineToDelete : "");
    setNewTitle("");
    setFormError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/workouts/${encodeURIComponent(routineToDelete)}`,
        { method: "DELETE", headers: getAuthHeaders() },
      );
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result.message || `Delete failed (${response.status}).`,
        );
      }
    } catch (error) {
      console.error("Failed to delete routine:", error);
      setLogError(
        error instanceof Error ? error.message : "Failed to delete routine.",
      );
    }
  }

  //Rename workout
  async function renameSelectedRoutine(event) {
    event.preventDefault();
    const oldName = activeRoutine;
    const newName = renameTitle.trim();

    if (!oldName) return;
    if (!newName) {
      setRenameError("Enter a title: ");
      return;
    }

    if (newName === oldName) {
      setRenameError("Title used!");
      return;
    }

    if (
      routineNames.some(
        (routine) =>
          routine !== oldName &&
          routine.toLowerCase() === newName.toLowerCase(),
      )
    ) {
      setRenameError("Error: Title already used!");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/workouts/${encodeURIComponent(oldName)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({ newName }),
        },
      );
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result.message || `Renamed failed (${response.status})`,
        );
      }
    } catch (error) {
      setRenameError(
        error instanceof Error ? error.message : "Failed to rename workout.",
      );
      return;
    }

    //Moved saved exercises from old workout title to new one
    const { [oldName]: movedItems, ...otherItems } = routineItems;
    saveUpdatedItems({ ...otherItems, [newName]: movedItems || [] });
    updateRoutines(routineNames.map((r) => (r === oldName ? newName : r)));
    selectRoutine(newName);
    setRenameTitle("");
    setRenameError("");
    setShowRename(false);
    setDeleteRoutineMessage("");
  }
  //Keep the saved data and the page state in sync
  function saveUpdatedItems(updatedItems) {
    saveRoutineItems(updatedItems);
    setRoutineItems(updatedItems);
  }
  //Change sets, reps or the exercise for one item
  function updateRoutineItem(itemId, updates) {
    const updatedItems = {
      ...routineItems,
      [activeRoutine]: selectedRoutineItems.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item,
      ),
    };
    saveUpdatedItems(updatedItems);
  }
  //Add a new exercise with default sets and reps
  function addRoutineExercise(exercise) {
    const updatedItems = {
      ...routineItems,
      [activeRoutine]: [
        ...selectedRoutineItems,
        {
          id: crypto.randomUUID(),
          exercise,
          sets: "3",
          reps: "10",
        },
      ],
    };
    saveUpdatedItems(updatedItems);
  }
  //Remove an exercise from the selected workout
  function deleteRoutineExercise(itemId) {
    const updatedItems = {
      ...routineItems,
      [activeRoutine]: selectedRoutineItems.filter(
        (item) => item.id !== itemId,
      ),
    };
    saveUpdatedItems(updatedItems);
  }

  //Add routine to backend
  async function sendRoutine(url, successText) {
    console.log("log button clicked");
    setLogMessage("");
    setLogError("");

    if (!activeRoutine || selectedRoutineItems.length === 0) {
      setLogError("Add an exercise before logging.");
      return;
    }

    const payload = {
      routineName: activeRoutine,
      exercises: selectedRoutineItems.map((item) => ({
        exercise: item.exercise?._id ?? item.exercise?.id,
        sets: Number(item.sets),
        reps: Number(item.reps),
      })),
    };

    if (
      payload.exercises.some((e) => !e.exercise || e.sets < 1 || e.reps < 1)
    ) {
      setLogError("Add valid reps and sets to continue.");
      return;
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            `Failed to log session (${response.status}).`,
        );
      }
      setLogMessage(successText);
    } catch (error) {
      setLogError(
        error instanceof Error ? error.message : "Failed to log session!",
      );
    }
  }

  function handleSaveRoutine() {
    sendRoutine(`${API_BASE_URL}/api/workouts`, `Saved routine!`);
  }

  function handleLogSession() {
    sendRoutine(`${API_BASE_URL}/api/sessions`, `Logged session!`);
  }

  return (
    <div className="workout-preview tf-shell workout-page">
      <TrainingSidebar activePage="workout" />
      <div className="tf-main">
        <main className="wp-container">
          <h1 className="page-slogan">Your plan. Room to adapt.</h1>
          <p className="wp-intro">
            Build a routine, make it yours and swap when life gets in the way.
          </p>
          <div className="tf-workout-layout">
            <section className="tf-card">
              <header className="routine-header">
                {routineNames.length > 0 && (
                  <div className="routine-dropdown">
                    <label htmlFor="filter-routine">Select a workout: </label>
                    <select
                      id="filter-routine"
                      value={activeRoutine}
                      onChange={(event) => {
                        selectRoutine(event.target.value);
                        setDeleteRoutineMessage("");
                      }}
                    >
                      {routineNames.map((routine) => (
                        <option key={routine} value={routine}>
                          {routine}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <form className="routine-title-form" onSubmit={addWorkout}>
                  <label className="tf-field">
                    <span>Workout title</span>
                    <input
                      value={newTitle}
                      maxLength={60}
                      onChange={(event) => {
                        setNewTitle(event.target.value);
                        setFormError("");
                      }}
                      required
                    />
                  </label>
                  <button className="wp-primary" type="submit">
                    Add workout
                  </button>

                  {formError && (
                    <p className="routine-form-error" role="alert">
                      {formError}
                    </p>
                  )}
                </form>
              </header>
              {activeRoutine && deleteRoutineMessage && (
                <p role="status">Deleted “{deleteRoutineMessage}”.</p>
              )}
              {activeRoutine && (
                <>
                  <section className="routine-details">
                    <div className="routine-details-heading">
                      <h2>{activeRoutine}</h2>
                      <div className="routine-details-actions">
                        <a className="tf-text-button" href="#exercise-library">
                          See exercises
                        </a>

                        <button
                          className="tf-text-button"
                          type="button"
                          onClick={deleteSelectedRoutine}
                        >
                          Delete workout
                        </button>

                        <button
                          className="tf-text-button"
                          type="button"
                          onClick={() => {
                            setShowRename((prev) => !prev);
                            setRenameError("");
                          }}
                        >
                          Rename workout
                        </button>
                      </div>
                    </div>
                  </section>
                  {showRename && (
                    <form
                      className="routine-title-form"
                      onSubmit={renameSelectedRoutine}
                    >
                      <label className="tf-field">
                        <span>Rename workout</span>
                        <input
                          value={renameTitle}
                          maxLength={60}
                          onChange={(event) => {
                            setRenameTitle(event.target.value);
                            setRenameError("");
                          }}
                        />
                        <button
                          className="tf-text-button"
                          type="button"
                          onClick={() => {
                            setShowRename(false);
                            setRenameTitle("");
                            setRenameError("");
                          }}
                        >
                          Cancel
                        </button>
                        {renameError && (
                          <p className="routine-form-error" role="alert">
                            {renameError}
                          </p>
                        )}
                      </label>
                    </form>
                  )}
                  <WorkoutRoutineCard
                    routine={activeRoutine}
                    items={selectedRoutineItems}
                    exercises={routineExercises}
                    onSetsChange={(itemId, sets) =>
                      updateRoutineItem(itemId, { sets })
                    }
                    onRepsChange={(itemId, reps) =>
                      updateRoutineItem(itemId, { reps })
                    }
                    onAddExercise={addRoutineExercise}
                    onDeleteExercise={deleteRoutineExercise}
                    onSwapExercise={(itemId, exercise) =>
                      updateRoutineItem(itemId, { exercise })
                    }
                    exerciseLoadError={routineExerciseError}
                  />
                  <div className="workout-actions">
                    <button
                      className="log-button"
                      type="button"
                      onClick={handleLogSession}
                    >
                      <span>Log Session</span>
                    </button>
                    <button
                      className="wp-primary"
                      type="button"
                      onClick={handleSaveRoutine}
                    >
                      <span>✓ Save Workout</span>
                    </button>
                  </div>

                  {logMessage && <p role="status">{logMessage}</p>}
                  {logError && <p role="alert">{logError}</p>}
                </>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
