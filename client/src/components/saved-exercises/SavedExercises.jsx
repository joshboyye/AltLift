import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "./SavedExercises.css";

export default function SavedExercises() {
  return (
    <div className="tf-shell">
      <TrainingSidebar activePage="saved-exercises" />
      <main className="tf-main">
        <section className="saved-exercises-page">
          <h1 className="page-slogan">Saved exercises</h1>
          <p>Exercises you save from the Exercise Library will appear here.</p>
          {/* <a href="#exercise-library">Browse the Exercise Library</a> */}
          <p className="saved-exercises-note">
            Saving exercises to your account is not connected yet.
          </p>
        </section>
      </main>
    </div>
  );
}
