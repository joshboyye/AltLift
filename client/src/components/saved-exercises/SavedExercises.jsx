import { useState } from "react";
import "./SavedExercises.css";
import { initialWorkouts } from "../../data.js";
const MUSCLES = [
  "All muscles",
  "Chest",
  "Lats",
  "Upper back",
  "Lower back",
  "Biceps",
  "Triceps",
  "Forearms",
  "Front delts",
  "Side delts",
  "Rear delts",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Abs",
  "Obliques",
  "Adductors",
  "Hip flexors",
  "Traps",
];

export default function SavedExercises() {
  const [selectedMuscle, setSelectedMuscle] = useState("All muscles");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSession, setSelectedSession] = useState("");

  return (
    <div className="saved-exercise-field">
      <div className="saved-page-header">
        <h1 className="saved-title">The lifts you come back to.</h1>
        <p className="saved-subtitle">
          Your personal shortlist, ready for the next session.
        </p>
      </div>

      <div className="filter-field">
        <div className="search-box">
          <input
            id="search-exercises"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exercises.."
          />
        </div>

        <div className="muscle-dropdown">
          <select
            id="filter-muscle"
            value={selectedMuscle}
            onChange={(e) => setSelectedMuscle(e.target.value)}
          >
            {MUSCLES.map((muscle) => (
              <option key={muscle} value={muscle}>
                {muscle}
              </option>
            ))}
          </select>
        </div>

        <p className="session-dropdown-caption">Add to: </p>
        <div className="session-dropdown">
          <select
            id="filter-session"
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
          >
            {initialWorkouts.map((workout) => (
              <option key={workout.id} value={workout.id}>
                {workout.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
