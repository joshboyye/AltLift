import { useEffect } from "react";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import SavedRoutineCard from "../cards/SavedRoutineCard.jsx";
import "../workout/WorkoutPage.css";
import "../saved-programs/SavedPrograms.css";

export default function SavedPrograms() {
  useEffect(() => {
    document.title = "Saved programs — AltLift";
  }, []);

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="saved-programs" />
      <div className="tf-main">
        <main className="wp-container">
          <h1 className="page-slogan">Saved programs</h1>
          <p className="wp-intro">See your logged sessions.</p>
          <section>
            <SavedRoutineCard />
          </section>
          <footer className="wp-footer">
            <span>MADE FOR THE WAY YOU ACTUALLY TRAIN.</span>
            <span>altlift.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
