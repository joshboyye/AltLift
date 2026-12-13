import { useEffect } from "react";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import SavedSessionCard from "../cards/SavedSessionCard.jsx";
import "../workout/WorkoutPage.css";

export default function SavedSessions() {
  useEffect(() => {
    document.title = "Saved sessions — AltLift";
  }, []);

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="saved-sessions" />
      <div className="tf-main">
        <main className="wp-container">
          <h1 className="page-slogan">Saved sessions</h1>
          <p className="wp-intro">See your logged activity.</p>
          <section>
            <SavedSessionCard />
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
