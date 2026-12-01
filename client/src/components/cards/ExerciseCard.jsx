import React from "react";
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
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
        {illustration && (
          <img src={illustration} className="card-img-top" alt={name} />
        )}
      </div>

      <div className="card-body">
        <p>
          {level} - {primaryMuscles}
        </p>
        <h2 className="card-title">{exercise.name}</h2>
        <p className="card-subtitle">{exercise.equipment}</p>
        <p className="card-description">{exercise.description}</p>
      </div>

      <div className="card-bottom">
        <a>View Exercise</a>
        <span>
          <button className="add-button">Add+</button>
        </span>
      </div>
    </article>
  );
}
