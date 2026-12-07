import { useEffect, useRef, useState } from "react";
import {
  equipmentLabel,
  exerciseById,
  focusLabel,
  goalLabel,
} from "../training/workoutData.js";
import {
  initialTraining,
  isTraining,
  storageKey,
  createLocalWorkout,
  eligibleSwaps,
  blockedItems,
} from "../training/trainingFeatures.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "./WorkoutPage.css";

function readTraining() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return isTraining(saved) ? saved : structuredClone(initialTraining);
  } catch {
    return structuredClone(initialTraining);
  }
}

function SwapDialog({ item, workout, profile, flags, onClose, onApply }) {
  const dialog = useRef(null);
  const options = eligibleSwaps(workout, item.exerciseId, profile, flags);
  const [selection, setSelection] = useState(options[0]?.id || "");
  const original = exerciseById(item.exerciseId);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="tf-dialog"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="swap-heading"
    >
      <header>
        <div>
          <p className="wp-kicker">KEEP THE PATTERN. CHANGE THE LIFT.</p>
          <h2 id="swap-heading">Swap your exercise</h2>
        </div>
        <button
          type="button"
          className="tf-close"
          onClick={onClose}
          aria-label="Close swap chooser"
        >
          &times;
        </button>
      </header>
      <div className="tf-replacing">
        <small>REPLACING</small>
        <strong>{original.name}</strong>
        <span>
          {item.sets} sets &times; {item.reps} &middot; {original.pattern}
        </span>
      </div>
      {options.length ? (
        <fieldset className="tf-swap-options">
          <legend>Choose an alternative</legend>
          {options.map((exercise, index) => (
            <label
              key={exercise.id}
              className={selection === exercise.id ? "chosen" : ""}
            >
              <input
                type="radio"
                name="swap-choice"
                value={exercise.id}
                checked={selection === exercise.id}
                onChange={() => setSelection(exercise.id)}
              />
              <span>
                <small>0{index + 1} / PATTERN MATCHED</small>
                <strong>{exercise.name}</strong>
                <em>{equipmentLabel(exercise.equipment)}</em>
                <p>{exercise.why}</p>
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="wp-empty">
          <h3>No matching alternatives yet.</h3>
          <p>
            Try changing your available equipment. Current movement preferences
            are applied to every option.
          </p>
        </div>
      )}
      <p className="wp-note">
        Sets and reps carry over. Choose a suitable load for the new movement.
        Alternatives are not exact equivalents.
      </p>
      <button
        type="button"
        className="wp-primary"
        disabled={!selection}
        onClick={() => onApply(selection)}
      >
        Save swap to workout <span>&harr;</span>
      </button>
    </dialog>
  );
}

export default function WorkoutPage() {
  const [training, setTraining] = useState(readTraining);
  const [message, setMessage] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [swap, setSwap] = useState(null);
  const [session, setSession] = useState(null);
  const [completed, setCompleted] = useState([]);
  const { profile, flags, active: workout } = training;
  const conflicts = workout ? blockedItems(workout, profile, flags) : [];

  useEffect(() => {
    document.title = `My workouts \u2014 AltLift`;
  }, []);

  function commit(next, success = "") {
    setTraining(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
      setMessage(success);
    } catch {
      setStorageError(true);
      setMessage(
        "Your changes are available for this visit, but could not be saved on this device.",
      );
    }
  }

  function updateActive(items) {
    commit({ ...training, active: { ...workout, items } });
  }

  function generate() {
    if (session) {
      setMessage("Finish the current session before building another workout.");
      return;
    }
    const next = createLocalWorkout(profile, flags);
    if (!next.items.length) {
      setMessage(
        "No exercises match your equipment and movement preferences. Review your setup and try again.",
      );
      return;
    }
    commit(
      { ...training, active: next },
      "Sample workout created from your saved preferences.",
    );
  }

  function saveProgram(event) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title")).trim();
    if (!title) return;
    if (workout.items.some((item) => !item.reps.trim())) {
      setMessage(
        "Enter a rep or time target for every exercise before saving.",
      );
      return;
    }
    const saved = { ...structuredClone(workout), title };
    commit(
      {
        ...training,
        active: saved,
        programs: [
          ...training.programs.filter((program) => program.id !== saved.id),
          saved,
        ],
      },
      "Program saved on this device.",
    );
  }

  function finishSession() {
    const entry = {
      id: crypto.randomUUID(),
      title: workout.title,
      date: new Date().toISOString(),
      completed: completed.length,
      total: workout.items.length,
    };
    commit(
      { ...training, history: [entry, ...training.history].slice(0, 30) },
      "Session recorded on this device.",
    );
    setSession(null);
    setCompleted([]);
  }

  return (
    <div className="workout-preview tf-shell workout-page">
      <TrainingSidebar activePage="workout" />
      <div className="tf-main">
        <main className="wp-container">
          <h1>Your plan. Room to adapt.</h1>

          {message && (
            <div className="tf-status" role="status">
              {message}
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setMessage("")}
              >
                &times;
              </button>
            </div>
          )}
          {storageError && (
            <p className="tf-warning" role="alert">
              Device storage is unavailable. Changes will be lost when you leave
              or reload.
            </p>
          )}

          <div className="tf-workout-layout">
            <aside>
              <div className="tf-card">
                <h2>Your training setup</h2>
                <dl className="tf-details">
                  <dt>Goal</dt>
                  <dd>{goalLabel(profile.goal)}</dd>
                  <dt>Experience</dt>
                  <dd>{profile.experience}</dd>
                  <dt>Workout</dt>
                  <dd>
                    {focusLabel(profile.focus)} · {profile.duration} min
                  </dd>
                  <dt>Gym</dt>
                  <dd>{training.gymName}</dd>
                  <dt>Equipment</dt>
                  <dd>{equipmentLabel(profile.equipment)}</dd>
                  <dt>Movement preferences</dt>
                  <dd>{flags.patterns.join(", ") || "None selected"}</dd>
                </dl>
                <a className="tf-link" href="#profile">
                  Edit training preferences →
                </a>
                <a className="tf-link" href="#gym">
                  Manage equipment →
                </a>
              </div>
              <div className="tf-callout">
                <strong>Keep your momentum.</strong>
                <p>
                  A useful swap matches a movement pattern and your available
                  equipment.
                </p>
                <a href="#saved-programs">View saved programs →</a>
              </div>
            </aside>
            <section className="tf-card">
              <div className="tf-section-heading">
                <h2>
                  {workout ? workout.title : "Your next session starts here."}
                </h2>
                {workout && <span className="tf-pill">SAMPLE WORKOUT</span>}
              </div>
              {!workout ? (
                <div className="wp-empty">
                  <div>✳</div>
                  <h3>Let’s make a plan.</h3>
                  <p>Save your preferences, then build an example workout.</p>
                  <button className="wp-primary" onClick={generate}>
                    Build sample workout →
                  </button>
                </div>
              ) : (
                <>
                  {conflicts.length > 0 && (
                    <p className="tf-warning">
                      {conflicts.length} exercise(s) conflict with your current
                      equipment, experience, or movement preferences. Swap them
                      or build a fresh workout.
                    </p>
                  )}
                  <div className="tf-program-controls">
                    <label className="tf-field">
                      <span>Rest between sets (seconds)</span>
                      <input
                        type="number"
                        min="15"
                        max="300"
                        step="15"
                        value={workout.rest || 90}
                        disabled={!!session}
                        onChange={(e) =>
                          commit({
                            ...training,
                            active: {
                              ...workout,
                              rest: Math.min(
                                300,
                                Math.max(15, Number(e.target.value) || 90),
                              ),
                            },
                          })
                        }
                      />
                    </label>
                    <span>
                      {workout.items.length} exercises ·{" "}
                      {workout.items.reduce((sum, x) => sum + x.sets, 0)} total
                      sets
                    </span>
                  </div>
                  <div className="tf-exercise-list">
                    {workout.items.map((item, i) => {
                      const exercise = exerciseById(item.exerciseId);
                      return (
                        <article
                          className={`tf-exercise ${conflicts.includes(item) ? "conflict" : ""}`}
                          key={item.exerciseId}
                        >
                          <div className="tf-exercise-heading">
                            <span className="wp-index">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <div>
                              <small>
                                {exercise.muscle} · {exercise.pattern}
                              </small>
                              <h3>{exercise.name}</h3>
                              <p>{equipmentLabel(exercise.equipment)}</p>
                            </div>
                            <button
                              className="wp-swap"
                              type="button"
                              disabled={!!session}
                              onClick={() => setSwap(item)}
                            >
                              Find a swap ⇄
                            </button>
                          </div>
                          <div className="tf-item-inputs">
                            <label>
                              Sets
                              <input
                                aria-label={`Sets for ${exercise.name}`}
                                type="number"
                                min="1"
                                max="8"
                                value={item.sets}
                                disabled={!!session}
                                onChange={(e) =>
                                  updateActive(
                                    workout.items.map((x) =>
                                      x === item
                                        ? {
                                            ...x,
                                            sets: Math.min(
                                              8,
                                              Math.max(
                                                1,
                                                Number(e.target.value) || 1,
                                              ),
                                            ),
                                          }
                                        : x,
                                    ),
                                  )
                                }
                              />
                            </label>
                            <label>
                              Reps / time
                              <input
                                aria-label={`Reps for ${exercise.name}`}
                                value={item.reps}
                                maxLength={24}
                                disabled={!!session}
                                onChange={(e) =>
                                  updateActive(
                                    workout.items.map((x) =>
                                      x === item
                                        ? { ...x, reps: e.target.value }
                                        : x,
                                    ),
                                  )
                                }
                              />
                            </label>
                            <label>
                              Load (optional)
                              <input
                                aria-label={`Load for ${exercise.name}`}
                                placeholder="e.g. 10 kg"
                                maxLength={20}
                                value={item.load || ""}
                                disabled={!!session}
                                onChange={(e) =>
                                  updateActive(
                                    workout.items.map((x) =>
                                      x === item
                                        ? { ...x, load: e.target.value }
                                        : x,
                                    ),
                                  )
                                }
                              />
                            </label>
                            {session && (
                              <label className="tf-checkbox">
                                <input
                                  type="checkbox"
                                  aria-label={`Mark ${exercise.name} complete`}
                                  checked={completed.includes(item.exerciseId)}
                                  onChange={() =>
                                    setCompleted((old) =>
                                      old.includes(item.exerciseId)
                                        ? old.filter(
                                            (id) => id !== item.exerciseId,
                                          )
                                        : [...old, item.exerciseId],
                                    )
                                  }
                                />
                                Done
                              </label>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  {!session ? (
                    <>
                      <form className="tf-save-program" onSubmit={saveProgram}>
                        <label className="tf-field">
                          <span>Program name</span>
                          <input
                            name="title"
                            key={workout.id + workout.title}
                            defaultValue={workout.title}
                            required
                            maxLength={60}
                          />
                        </label>
                        <button className="tf-outline" type="submit">
                          Save program
                        </button>
                      </form>
                      <button
                        className="wp-primary"
                        type="button"
                        disabled={conflicts.length > 0}
                        onClick={() => {
                          setSession(workout.id);
                          setCompleted([]);
                        }}
                      >
                        Start & log session →
                      </button>
                    </>
                  ) : (
                    <div className="tf-callout">
                      <strong>
                        Session in progress · {completed.length}/
                        {workout.items.length} exercises complete
                      </strong>
                      <p>
                        Mark each exercise done as you go. Session progress is
                        temporary until you record it.
                      </p>
                      <button className="tf-outline" onClick={finishSession}>
                        Record session
                      </button>
                      <button
                        className="tf-text-button"
                        onClick={() => {
                          setSession(null);
                          setCompleted([]);
                        }}
                      >
                        Discard session
                      </button>
                    </div>
                  )}
                  <p className="wp-note">
                    Local templates respond to your saved focus, goal, session
                    length, equipment, and selected movement types. They are not
                    live AI recommendations. Choose a comfortable load and stop
                    if a movement causes pain.
                  </p>
                </>
              )}
            </section>
          </div>
          <footer className="wp-footer">
            <span>MADE FOR THE WAY YOU ACTUALLY TRAIN.</span>
            <span>altlift.</span>
          </footer>
        </main>
      </div>
      {swap && workout && (
        <SwapDialog
          item={swap}
          workout={workout}
          profile={profile}
          flags={flags}
          onClose={() => setSwap(null)}
          onApply={(id) => {
            if (
              !eligibleSwaps(workout, swap.exerciseId, profile, flags).some(
                (exercise) => exercise.id === id,
              )
            )
              return;
            updateActive(
              workout.items.map((item) =>
                item.exerciseId === swap.exerciseId
                  ? { ...item, exerciseId: id, load: "" }
                  : item,
              ),
            );
            setSwap(null);
            setMessage(
              "Exercise swapped. Sets and reps kept; choose a suitable load for the new exercise.",
            );
          }}
        />
      )}
    </div>
  );
}
