import { useEffect, useState } from "react";
import { focusLabel, goalLabel } from "../training/workoutData.js";
import {
  initialTraining,
  blockedItems,
} from "../training/trainingFeatures.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "./SavedPrograms.css";

export default function SavedPrograms() {
  const [training, setTraining] = useState(() =>
    structuredClone(initialTraining),
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Saved programs — AltLift";
  }, []);

  function commit(next, success = "") {
    setTraining(next);
    setMessage(success);
  }

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="saved-programs" />
      <div className="tf-main">
        <main className="wp-container">
          <h1>The plans you come back to.</h1>
          <p className="wp-intro">
            Load a saved program or look back at your recent sessions.
          </p>
          {message && (
            <div className="tf-status" role="status">
              {message}
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setMessage("")}
              >
                ×
              </button>
            </div>
          )}
          <div className="tf-program-grid">
            {training.programs.length === 0 && (
              <div className="tf-card wp-empty">
                <h2>A home for your go-to plans.</h2>
                <p>
                  Create a sample workout, give it a name, and save it here.
                </p>
                <a href="#workout" className="tf-link">
                  Build a workout →
                </a>
              </div>
            )}
            {training.programs.map((program) => (
              <article className="tf-card" key={program.id}>
                <span className="tf-pill">
                  {focusLabel(program.profile.focus)}
                </span>
                <h2 className="tf-subheading">{program.title}</h2>
                <p className="wp-note">
                  {program.items.length} exercises ·{" "}
                  {goalLabel(program.profile.goal)}
                </p>
                <p className="wp-note">
                  {blockedItems(program, training.profile, training.flags)
                    .length
                    ? "Review this program against your current gym and movement preferences."
                    : "Matches your current equipment and movement preferences."}
                </p>
                <button
                  className="wp-primary"
                  onClick={() => {
                    commit({
                      ...training,
                      active: structuredClone(program),
                    });
                    window.location.hash = "workout";
                  }}
                >
                  Load program →
                </button>
                <button
                  className="tf-text-button"
                  onClick={() =>
                    commit(
                      {
                        ...training,
                        programs: training.programs.filter(
                          (item) => item.id !== program.id,
                        ),
                      },
                      "Saved program removed. Your current workout is still available.",
                    )
                  }
                >
                  Remove saved program
                </button>
              </article>
            ))}
          </div>
          <section className="tf-card tf-history">
            <h2>Recent sessions</h2>
            {training.history.length ? (
              training.history.map((entry) => (
                <div key={entry.id}>
                  <strong>{entry.title}</strong>
                  <span>
                    {new Date(entry.date).toLocaleDateString()} ·{" "}
                    {entry.completed}
                    {Number.isInteger(entry.total)
                      ? `/${entry.total}`
                      : ""}{" "}
                    exercises complete
                  </span>
                </div>
              ))
            ) : (
              <p className="wp-note">Recorded sessions will appear here.</p>
            )}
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
