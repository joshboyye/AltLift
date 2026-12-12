import { useEffect, useState } from "react";
import { movementOptions } from "../training/trainingFeatures.js";
import {
  readPreferences,
  savePreferences,
  syncPreferences,
} from "../cards/preferenceStorage.js";
import { normalizePattern } from "../cards/swapFilters.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "./Movement.css";

// Saved patterns use the exercise names ("Hinge"), the checkboxes use "Hip hinge"
function checkedOptions(avoidPatterns) {
  return movementOptions.filter((option) =>
    avoidPatterns.includes(normalizePattern(option)),
  );
}

export default function Movement() {
  const [saved] = useState(readPreferences);
  const [patterns, setPatterns] = useState(() =>
    checkedOptions(saved.avoidPatterns),
  );
  const [message, setMessage] = useState("");

  // Load what's saved on the user's account
  useEffect(() => {
    let active = true;
    syncPreferences().then((latest) => {
      if (active) setPatterns(checkedOptions(latest.avoidPatterns));
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      await savePreferences({
        movementPrefName: String(data.get("name")).trim(),
        movementNotes: String(data.get("notes")).trim(),
        avoidPatterns: patterns,
      });
      setMessage(
        "Movement preferences saved. Swaps will skip the movements you selected.",
      );
    } catch (error) {
      setMessage(
        `Saved on this device, but not to your account: ${error.message}`,
      );
    }
  }

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="movement" />
      <div className="tf-main">
        <main className="wp-container">
          <h1 className="page-slogan">Your comfort comes first.</h1>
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
          <form className="tf-card tf-form" onSubmit={handleSave}>
            <h2>Movement &amp; mobility preferences</h2>
            <label className="tf-field">
              <span>Preference name (optional)</span>
              <input
                name="name"
                defaultValue={saved.movementPrefName}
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
                defaultValue={saved.movementNotes}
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
