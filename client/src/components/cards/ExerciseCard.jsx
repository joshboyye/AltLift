import { useState } from "react";
import "./ExerciseCard.css";

export default function ExerciseCard({
  exercise = {},
  isFavorite = false,
  onToggleFavorite,
  onViewExercise,
  onAddExercise,
  isAddDisabled = false,
  conflicts = [],
}) {
  const [popping, setPopping] = useState(false);
  const blocked = conflicts.length > 0;
  const {
    _id,
    identifier,
    name = "Unnamed Exercise",
    pattern,
    primaryMuscles = [],
    secondaryMuscles = [],
    equipment = [],
    level = "Beginner",
    description = "",
    illustration,
  } = exercise;
  return (
    <article className="card" data-id={_id || identifier}>
      <div className="card-top">
        <button
          type="button"
          className={`favorite-button${isFavorite ? " is-favorite" : ""}${
            popping ? " is-popping" : ""
          }`}
          onClick={() => {
            if (!isFavorite) setPopping(true);
            onToggleFavorite?.(exercise);
          }}
          onAnimationEnd={() => setPopping(false)}
          aria-pressed={isFavorite}
          aria-label={`${isFavorite ? "Remove" : "Add"} ${name} ${
            isFavorite ? "from" : "to"
          } favorites`}
        >
          <svg className="favorite-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
          </svg>
        </button>
        {illustration && (
          <img src={illustration} className="card-img-top" alt={name} />
        )}
      </div>

      <div className="card-body">
        <p>
          {level}
          {pattern ? ` · ${pattern}` : ""}
          {primaryMuscles.length ? ` · ${primaryMuscles.join(", ")}` : ""}
        </p>
        <h2 className="card-title">{name}</h2>
        <p className="card-subtitle">{equipment.join(", ")}</p>
        <p className="card-description">{description}</p>
        {secondaryMuscles.length > 0 && (
          <p className="card-secondary">
            Also works: {secondaryMuscles.join(", ")}
          </p>
        )}
      </div>

      {blocked && (
        <div className="card-conflict" role="note">
          This exercise does not work with your preferences.
          {conflicts.map((conflict) => (
            <span key={conflict}>{conflict}</span>
          ))}
        </div>
      )}

      <div className="card-bottom">
        <span>
          <button
            type="button"
            className="add-button"
            disabled={isAddDisabled || blocked}
            onClick={() => onAddExercise?.(exercise)}
          >
            {blocked ? "Not available" : "Add +"}
          </button>
        </span>
      </div>
    </article>
  );
}
