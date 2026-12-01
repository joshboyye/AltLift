import "./TrainingSidebar.css";
import { navigation } from "./trainingNavigation.js";

export default function TrainingSidebar({ activePage }) {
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
      </nav>
      <div className="tf-sidebar-note">
        <strong>
          A different lift.
          <br />
          The same momentum.
        </strong>
        <p>
          Your plan can adapt.
          <br />
          Your goals stay the same.
        </p>
      </div>
      <a className="tf-account" href="#login">
        ← Account preview
      </a>
    </aside>
  );
}
