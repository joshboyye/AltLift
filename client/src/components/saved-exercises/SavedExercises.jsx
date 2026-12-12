import { useEffect, useState } from "react";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import ExerciseCard from "../cards/ExerciseCard.jsx";
import {
  exerciseKey,
  loadSavedExercises,
  setExerciseSaved,
} from "../cards/savedExerciseStorage.js";
import "../exercise-library/ExerciseLibrary.css";
import "./SavedExercises.css";

export default function SavedExercises() {
  const [savedExercises, setSavedExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [removeError, setRemoveError] = useState("");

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

  //heart button on this page removes the exercise from saved
  async function removeSaved(exercise) {
    setRemoveError("");
    try {
      await setExerciseSaved(exercise, false);
      setSavedExercises((current) =>
        current.filter((saved) => exerciseKey(saved) !== exerciseKey(exercise)),
      );
    } catch (error) {
      setRemoveError(error.message);
    }
  }

  return (
    <div className="tf-shell">
      <TrainingSidebar activePage="saved-exercises" />
      <main className="tf-main">
        <section className="saved-exercises-page">
          <h1 className="page-slogan">Saved exercises</h1>
          <p>Exercises you save from the Exercise Library will appear here.</p>
          {removeError && (
            <p className="exercise-catalog-state error" role="alert">
              {removeError}
            </p>
          )}
          {isLoading ? (
            <p className="exercise-catalog-state" role="status">
              Loading saved exercises...
            </p>
          ) : loadError ? (
            <p className="exercise-catalog-state error" role="alert">
              Could not load your saved exercises: {loadError}
            </p>
          ) : savedExercises.length === 0 ? (
            <div className="saved-exercises-empty">
              <p>You haven't saved any exercises yet.</p>
              <a href="#exercise-library">Browse the Exercise Library</a>
            </div>
          ) : (
            <>
              <p className="exercise-catalog-count">
                {savedExercises.length}{" "}
                {savedExercises.length === 1
                  ? "saved exercise"
                  : "saved exercises"}
              </p>
              <div className="exercise-card-grid">
                {savedExercises.map((exercise) => (
                  <ExerciseCard
                    key={exerciseKey(exercise)}
                    exercise={exercise}
                    isFavorite
                    onToggleFavorite={removeSaved}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
