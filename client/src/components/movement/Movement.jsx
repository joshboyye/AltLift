import { useState } from "react";
import {
  initialTraining,
  movementOptions,
} from "../training/trainingFeatures.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "./Movement.css";

export default function Movement() {
  const [training, setTraining] = useState(() =>
    structuredClone(initialTraining),
  );
  const [patterns, setPatterns] = useState(training.flags.patterns);
  const [message, setMessage] = useState("");

  function savePreferences(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = {
      ...training,
      flags: {
        name: String(data.get("name")),
        notes: String(data.get("notes")),
        patterns,
      },
    };

    setTraining(next);
    setMessage(
      "Movement preferences updated. Existing workouts are checked against these preferences.",
    );
  }

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="movement" />
      <div className="tf-main">
        <main className="wp-container">
          <h1>Your comfort comes first.</h1>
          <p className="wp-intro">
            Choose movements to avoid when building workouts and comparing
            alternatives.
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
          <form className="tf-card tf-form" onSubmit={savePreferences}>
            <h2>Movement &amp; mobility preferences</h2>
            <label className="tf-field">
              <span>Preference name (optional)</span>
              <input
                name="name"
                defaultValue={training.flags.name}
                maxLength={80}
                placeholder="e.g. Avoid overhead movements"
              />
            </label>
            <fieldset className="tf-patterns">
              <legend>Movements to avoid</legend>
              {movementOptions.map((pattern) => (
                <label className="tf-checkbox" key={pattern}>
                  <input
                    type="checkbox"
                    checked={patterns.includes(pattern)}
                    onChange={() =>
                      setPatterns((current) =>
                        current.includes(pattern)
                          ? current.filter((value) => value !== pattern)
                          : [...current, pattern],
                      )
                    }
                  />
                  {pattern === "Vertical push" ? "Overhead pressing" : pattern}
                </label>
              ))}
            </fieldset>
            <label className="tf-field">
              <span>Your notes (optional)</span>
              <textarea
                name="notes"
                defaultValue={training.flags.notes}
                maxLength={600}
                placeholder="Anything you want to remember about your training?"
              />
            </label>
            <p className="wp-note">
              Selected movement types are excluded from new workouts and swaps.
              Free-text notes are saved for your reference and do not change
              filtering.
            </p>
            <button className="wp-primary" type="submit">
              Save preferences <span>✓</span>
            </button>
            <p className="wp-note">
              These preferences do not diagnose or treat injuries. Seek
              qualified advice about pain or injury concerns.
            </p>
          </form>
        </main>
      </div>
    </div>
  );
}
