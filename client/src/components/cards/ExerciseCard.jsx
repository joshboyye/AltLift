import "./ExerciseCard.css";

export default function ExerciseCard({
  exercise = {},
  isFavorite = false,
  onToggleFavorite,
  onViewExercise,
  onAddExercise,
}) {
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

      <div className="card-bottom">
        <button
          type="button"
          className="view-button"
          onClick={() => onViewExercise?.(exercise)}
        >
          View Exercise
        </button>
        <span>
          <button
            type="button"
            className="add-button"
            onClick={() => onAddExercise?.(exercise)}
          >
            Add+
          </button>
        </span>
      </div>
    </article>
  );
}
