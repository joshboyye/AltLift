import { useEffect } from "react";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "../workout/WorkoutPage.css";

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
          <section className="tf-card wp-empty" role="status">
            <h2>Saving sessions not available right now.</h2>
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
