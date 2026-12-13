import { useEffect, useState } from "react";
import { API_BASE_URL, getAuthHeaders } from "../../api.js";
import "./SavedRoutineCard.css";
const STORAGE_KEY = "altlift_workouts";
const ROUTINE_API_URL = `${API_BASE_URL}/api/workouts`;

export default function SavedRoutineCard() {
  const [routines, setRoutines] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRoutines() {
      try {
        const response = await fetch(ROUTINE_API_URL, {
          headers: getAuthHeaders(),
          signal: controller.signal,
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.error || result.message || "Failed to load routines.",
          );
        }

        const savedRoutines = Array.isArray(result)
          ? result
          : result.routines || [];

        setRoutines(savedRoutines);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRoutines));
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error ? error.message : "Failed to load routine.",
        );
      }
    }
    loadRoutines();
    return () => controller.abort();
  }, []);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(id) {
    if (!window.confirm("Delete this routine")) return;
    setDeleteError("");

    try {
      const response = await fetch(`${ROUTINE_API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to delete routine.",
        );
      }
      const updated = routines.filter((r) => r._id !== id);
      setRoutines(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Failed to delete routine.",
      );
    }
  }
  if (loadError) return <p role="alert">{loadError}</p>;
  if (routines.length === 0) return <p role="status">No saved routines yet.</p>;

  return (
    <>
      {deleteError && <p role="alert">{deleteError}</p>}
      <div className="wk-container">
        {routines.map((routine) => (
          <article className="wk-card" key={routine._id}>
            <h2>{routine.routineName}</h2>
            <p>
              Saved{" "}
              {new Date(routine.createdAt).toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
            <ul>
              {routine.exercises?.map((item, i) => (
                <li className="wk-details" key={item._id || i}>
                  {item.exercise?.name ?? "Exercise"} - {item.sets} x{" "}
                  {item.reps}
                </li>
              ))}
            </ul>
            <button
              className="wk-button"
              type="button"
              onClick={() => handleDelete(routine._id)}
            >
              Delete
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
