import "./ExerciseCard.css";

export default function ExerciseCard({
  exercise = {},
  isFavorite = false,
  onToggleFavorite,
  onViewExercise,
  onAddExercise,
  isAddDisabled = false,
}) {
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
          className="favorite-button"
          onClick={() => onToggleFavorite?.(exercise)}
          aria-pressed={isFavorite}
          aria-label={`${isFavorite ? "Remove" : "Add"} ${name} ${
            isFavorite ? "from" : "to"
          } favorites`}
        >
          {isFavorite ? "❤️" : "🤍"}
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
          <strong>This exercise does not work with your preferences.</strong>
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
            disabled={isAddDisabled}
            onClick={() => onAddExercise?.(exercise)}
            disabled={blocked}
          >
            {blocked ? "Not available" : "Add +"}
          </button>
        </span>
      </div>
    </article>
  );
}
