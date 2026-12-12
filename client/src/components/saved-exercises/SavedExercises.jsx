import { useEffect, useState } from "react";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import ExerciseCard from "../cards/ExerciseCard.jsx";
import {
  exerciseKey,
  loadSavedExercises,
} from "../cards/savedExerciseStorage.js";
import "../exercise-library/ExerciseLibrary.css";
import "./SavedExercises.css";

export default function SavedExercises() {
  const [savedExercises, setSavedExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  //load the user's saved exercises
  useEffect(() => {
    let active = true;
    loadSavedExercises()
      .then((exercises) => {
        if (active) setSavedExercises(exercises);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="tf-shell">
      <TrainingSidebar activePage="saved-exercises" />
      <main className="tf-main">
        <section className="saved-exercises-page">
          <h1 className="page-slogan">Saved exercises</h1>
          <p>Exercises you save from the Exercise Library will appear here.</p>
          {isLoading ? (
            <p className="exercise-catalog-state" role="status">
              Loading saved exercises...
            </p>
          ) : loadError ? (
            <p className="exercise-catalog-state error" role="alert">
              Could not load your saved exercises: {loadError}
            </p>
          ) : (
            <div className="exercise-card-grid">
              {savedExercises.map((exercise) => (
                <ExerciseCard
                  key={exerciseKey(exercise)}
                  exercise={exercise}
                  isFavorite
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
