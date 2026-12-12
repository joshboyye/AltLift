import { useId, useState } from "react";
import SwapDialog from "./SwapDialog.jsx";
import { readPreferences } from "./preferenceStorage.js";
import { preferenceConflicts } from "./swapFilters.js";

function PreferenceLinks() {
  return (
    <span>
      <a href="#gym">Update equipment</a> ·{" "}
      <a href="#movement">Update movement preferences</a>
    </span>
  );
}

export default function WorkoutRoutineCard({
  routine,
  items,
  exercises = [],
  onSetsChange,
  onRepsChange,
  onAddExercise,
  onDeleteExercise,
  onSwapExercise,
  exerciseLoadError = "",
}) {
  const searchId = useId();
  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("");
  const [swapItem, setSwapItem] = useState(null);
  const [preferences] = useState(readPreferences);
  const searchTerm = searchText.trim().toLowerCase();
  const matchingExercises = searchTerm
    ? exercises.filter((exercise) =>
        exercise.name?.toLowerCase().includes(searchTerm),
      )
    : [];

  const conflictCount = items.filter(
    (item) => preferenceConflicts(item.exercise, preferences).length,
  ).length;

  function addExercise(exercise) {
    if (preferenceConflicts(exercise, preferences).length) return;
    onAddExercise(exercise);
    setSearchText("");
  }

  return (
    <section className="tf-exercise-list" aria-label={`${routine} routine`}>
      <div>
        <label className="tf-field">
          <span id={searchId}>Search exercises to add</span>
          <input
            type="search"
            aria-labelledby={searchId}
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              setStatus("");
            }}
            placeholder="Type an exercise name.."
            disabled={!exercises.length}
          />
        </label>
        {matchingExercises.length > 0 && (
          <ul className="tf-exercise-list" aria-label="Exercise search results">
            {matchingExercises.map((exercise) => {
              const conflicts = preferenceConflicts(exercise, preferences);
              const blocked = conflicts.length > 0;
              return (
                <li
                  className={`tf-exercise${blocked ? " conflict" : ""}`}
                  key={exercise._id || exercise.identifier}
                >
                  <span>{exercise.name}</span>
                  <button
                    className="tf-outline"
                    type="button"
                    onClick={() => addExercise(exercise)}
                    disabled={blocked}
                  >
                    {blocked ? "Not available" : "Add"}
                  </button>
                  {blocked && (
                    <div className="routine-conflict-note">
                      <strong>
                        This exercise does not work with your preferences.
                      </strong>
                      {conflicts.map((conflict) => (
                        <span key={conflict}>{conflict}</span>
                      ))}
                      <PreferenceLinks />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {searchTerm && !matchingExercises.length && !exerciseLoadError && (
          <p className="wp-note">No exercises found.</p>
        )}
        {status && (
          <p className="wp-note" role="status">
            {status}
          </p>
        )}
        {exerciseLoadError && (
          <p className="tf-warning" role="alert">
            Could not load exercises: {exerciseLoadError}
          </p>
        )}
      </div>
      {conflictCount > 0 && (
        <div className="tf-warning routine-conflict-note" role="status">
          <strong>
            {conflictCount === 1
              ? "1 exercise in this workout does not work with your preferences."
              : `${conflictCount} exercises in this workout do not work with your preferences.`}
          </strong>
          <PreferenceLinks />
        </div>
      )}
      {items.length ? (
        <ul className="tf-exercise-list">
          {items.map((item) => {
            const conflicts = preferenceConflicts(item.exercise, preferences);
            return (
              <li
                className={`tf-exercise routine-exercise-card${conflicts.length ? " conflict" : ""}`}
                key={item.id}
              >
                <div className="tf-exercise-heading routine-exercise-heading">
                  <h3>
                    {item.exercise.name || "Unnamed Exercise"} ·{" "}
                    {item.exercise.equipment}
                  </h3>
                  <button
                    className="tf-text-button routine-exercise-delete"
                    type="button"
                    onClick={() => onDeleteExercise(item.id)}
                  >
                    Delete
                  </button>
                </div>
                {conflicts.length > 0 && (
                  <div className="tf-warning routine-conflict-note" role="note">
                    <strong>
                      This exercise does not work with your preferences.
                    </strong>
                    {conflicts.map((conflict) => (
                      <span key={conflict}>{conflict}</span>
                    ))}
                    <span>Swap it for an alternative that fits.</span>
                  </div>
                )}
                <div className="tf-item-inputs">
                  <label>
                    <span>Sets</span>
                    <input
                      type="number"
                      min="1"
                      value={item.sets}
                      onChange={(event) =>
                        onSetsChange(item.id, event.target.value)
                      }
                    />
                  </label>
                  <label>
                    <span>Reps</span>
                    <input
                      type="number"
                      min="1"
                      value={item.reps}
                      onChange={(event) =>
                        onRepsChange(item.id, event.target.value)
                      }
                    />
                  </label>
                  <button
                    className="wp-swap"
                    type="button"
                    onClick={() => setSwapItem(item)}
                  >
                    Swap
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="wp-empty">No exercises added to this workout yet.</p>
      )}
      {swapItem && (
        <SwapDialog
          item={swapItem}
          items={items}
          exercises={exercises}
          onClose={() => setSwapItem(null)}
          onApply={(exercise) => {
            onSwapExercise(swapItem.id, exercise);
            setStatus(
              `${swapItem.exercise.name} swapped for ${exercise.name}.`,
            );
            setSwapItem(null);
          }}
        />
      )}
    </section>
  );
}
