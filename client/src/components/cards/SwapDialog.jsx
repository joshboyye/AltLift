import { useEffect, useRef, useState } from "react";
import {
  equipmentLabel,
  filterSwapOptions,
  patternLabel,
} from "./swapFilters.js";
import { readPreferences } from "./preferenceStorage.js";

function exerciseKey(exercise) {
  return exercise?.identifier || exercise?._id || exercise?.name || "";
}

export default function SwapDialog({
  item,
  items,
  exercises,
  onClose,
  onApply,
  // { equipment, avoidPatterns }. Defaults to what the user saved on the
  // equipment and movement preferences pages.
  preferences,
}) {
  const dialog = useRef(null);
  const original = item.exercise;
  const [savedPreferences] = useState(readPreferences);
  const candidates = exercises.filter(
    (exercise) =>
      exercise.pattern === original.pattern &&
      exerciseKey(exercise) !== exerciseKey(original) &&
      !items.some(
        (routineItem) =>
          routineItem.id !== item.id &&
          exerciseKey(routineItem.exercise) === exerciseKey(exercise),
      ),
  );
  const activePreferences = preferences || savedPreferences;
  const { options, reasons } = filterSwapOptions(
    candidates,
    original,
    activePreferences,
  );
  const [selection, setSelection] = useState(exerciseKey(options[0]));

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
          {item.sets} sets &times; {item.reps} &middot;{" "}
          {patternLabel(original.pattern)}
        </span>
      </div>
      {options.length ? (
        <fieldset className="tf-swap-options">
          <legend>Choose an alternative</legend>
          {options.map((exercise, index) => (
            <label
              key={exerciseKey(exercise)}
              className={selection === exerciseKey(exercise) ? "chosen" : ""}
            >
              <input
                type="radio"
                name="swap-choice"
                value={exerciseKey(exercise)}
                checked={selection === exerciseKey(exercise)}
                onChange={() => setSelection(exerciseKey(exercise))}
              />
              <span>
                <small>0{index + 1} / PATTERN MATCHED</small>
                <strong>{exercise.name}</strong>
                <em>{exercise.equipment?.join(" + ") || "No equipment listed"}</em>
                <p>{exercise.description || exercise.cue}</p>
              </span>
            </label>
          ))}
        </fieldset>
      ) : reasons.length ? (
        <div className="wp-empty" role="status">
          <h3>This exercise does not work with your preferences.</h3>
          {reasons.map((reason) => (
            <p key={reason}>{reason}</p>
          ))}
          <p>
            <strong>Your equipment:</strong>{" "}
            {activePreferences.equipment?.length
              ? activePreferences.equipment.map(equipmentLabel).join(", ")
              : "None saved"}
            <br />
            <strong>Movements you avoid:</strong>{" "}
            {activePreferences.avoidPatterns?.length
              ? activePreferences.avoidPatterns.map(patternLabel).join(", ")
              : "None"}
          </p>
          <p>
            <a href="#gym">Update equipment</a> ·{" "}
            <a href="#movement">Update movement preferences</a>
          </p>
        </div>
      ) : (
        <div className="wp-empty">
          <h3>No matching alternatives yet.</h3>
          <p>No other exercises with the same movement pattern are available.</p>
        </div>
      )}
      {options.length > 0 && (
        <>
          <p className="wp-note">
            Sets and reps carry over. Choose a suitable load for the new movement.
            Alternatives are not exact equivalents.
          </p>
          <button
            type="button"
            className="wp-primary"
            disabled={!selection}
            onClick={() => {
              const selectedExercise = options.find(
                (exercise) => exerciseKey(exercise) === selection,
              );
              if (selectedExercise) onApply(selectedExercise);
            }}
          >
            Save swap to workout <span>&harr;</span>
          </button>
        </>
      )}
    </dialog>
  );
}
