import { useEffect, useState } from "react";
import { defaultProfile, equipmentOptions } from "../training/workoutData.js";
import {
  readPreferences,
  savePreferences,
  syncPreferences,
} from "../cards/preferenceStorage.js";
import { patternLabel } from "../cards/swapFilters.js";
import TrainingSidebar from "../cards/TrainingSidebar.jsx";
import "../workout/WorkoutPage.css";

export default function Equipment() {
  const [saved, setSaved] = useState(readPreferences);
  const [gymName, setGymName] = useState(saved.gymName);
  // Only tick what's actually saved, so the page matches what swaps use
  const [available, setAvailable] = useState(saved.equipment);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  // Load what's saved on the user's account
  useEffect(() => {
    let active = true;
    syncPreferences().then((latest) => {
      if (!active) return;
      setSaved(latest);
      if (latest.equipment.length) setAvailable(latest.equipment);
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveEquipment(event) {
    event.preventDefault();
    if (!available.length) {
      setMessage(
        "Select at least one equipment type, including bodyweight if you have no equipment.",
      );
      return;
    }

    const name = gymName.trim() || "My gym";
    setGymName(name);
    try {
      setSaved(await savePreferences({ gymName: name, equipment: available }));
      setMessage("Gym setup saved. Swaps will only show exercises you can do.");
    } catch (error) {
      setSaved(readPreferences());
      setMessage(
        `Saved on this device, but not to your account: ${error.message}`,
      );
    }
  }

  const groups = [
    ["Free weights", ["dumbbells", "barbell", "bench", "ez bar", "kettlebell"]],
    ["Machines & cables", ["cable", "machine"]],
    [
      "Bodyweight & accessories",
      ["bodyweight", "pull up bar", "ab wheel", "resistance band"],
    ],
  ];

  return (
    <div className="workout-preview tf-shell">
      <TrainingSidebar activePage="gym" />
      <div className="tf-main">
        <main className="wp-container">
          <h1 className="page-slogan">Your gym. Your possibilities.</h1>
          <p className="wp-intro">
            Choose the equipment you have, then save your gym setup.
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
          {!saved.equipment.length && (
            <p className="tf-warning" role="note">
              You haven't saved your gym yet, so swaps show every exercise.
              Pick a preset or your equipment below and save.
            </p>
          )}
          <form onSubmit={saveEquipment}>
            <div className="tf-card">
              <label className="tf-field">
                <span>Gym name</span>
                <input
                  name="gymName"
                  maxLength={60}
                  value={gymName}
                  onChange={(event) => setGymName(event.target.value)}
                />
              </label>
              <div className="tf-presets">
                <button
                  type="button"
                  onClick={() =>
                    setAvailable(equipmentOptions.map((item) => item.id))
                  }
                >
                  Full gym
                </button>
                <button
                  type="button"
                  onClick={() => setAvailable(defaultProfile.equipment)}
                >
                  Home gym
                </button>
                <button
                  type="button"
                  onClick={() => setAvailable(["bodyweight"])}
                >
                  No equipment
                </button>
              </div>
              <label className="tf-field">
                <span>Search equipment</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search equipment…"
                  type="search"
                />
              </label>
            </div>
            <div className="tf-equipment-grid">
              {groups.map(([title, ids]) => (
                <fieldset className="tf-card" key={title}>
                  <legend>{title}</legend>
                  {equipmentOptions
                    .filter(
                      (item) =>
                        ids.includes(item.id) &&
                        item.label.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((item) => (
                      <label className="tf-checkbox" key={item.id}>
                        <input
                          type="checkbox"
                          checked={available.includes(item.id)}
                          onChange={() =>
                            setAvailable((current) =>
                              current.includes(item.id)
                                ? current.filter((id) => id !== item.id)
                                : [...current, item.id],
                            )
                          }
                        />
                        {item.label}
                      </label>
                    ))}
                </fieldset>
              ))}
            </div>
            {!equipmentOptions.some((item) =>
              item.label.toLowerCase().includes(search.toLowerCase()),
            ) && <p className="wp-note">No equipment matches this search.</p>}
            <button className="wp-primary" type="submit">
              Save gym setup <span>✓</span>
            </button>
            <div className="tf-callout">
              <strong>Your movement preferences travel with your plan.</strong>
              <p>
                {saved.avoidPatterns.length
                  ? saved.avoidPatterns.map(patternLabel).join(" · ")
                  : "No movement restrictions selected."}
              </p>
              <a href="#movement">Edit movement preferences →</a>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
