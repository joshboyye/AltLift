import "./TrainingSidebar.css";
import { navigation } from "./trainingNavigation.js";

export default function TrainingSidebar({ activePage }) {
  //Signout returns to login page
  function handleSignOut() {
    localStorage.removeItem("altlift_token");
    sessionStorage.removeItem("altlift_token");
    localStorage.removeItem("altlift_profile");
    window.location.hash = "login";
  }

  return (
    <aside className="tf-sidebar">
      <a href="#workout" className="tf-brand">
        <span>▲</span> altlift<b>.</b>
      </a>
      <p>YOUR TRAINING SPACE</p>
      <nav aria-label="Training navigation">
        {navigation.map(([id, label, icon]) => (
          <a
            key={id}
            href={`#${id}`}
            className={activePage === id ? "active" : ""}
            aria-current={activePage === id ? "page" : undefined}
          >
            <span aria-hidden="true">{icon}</span>
            {label}
          </a>
        ))}

        <button className="tf-account" type="button" onClick={handleSignOut}>
          Sign out
        </button>
      </nav>
    </aside>
  );
}
