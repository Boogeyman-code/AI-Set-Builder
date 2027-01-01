import { Link } from "react-router-dom";
export default function Entries({ items }) {
  return items.length ? (
    items.map((s) => (
      <Link className="entry" key={s.id} to={"/library/" + s.id}>
        {s.event_type} · {s.genre}
        <span>
          {s.duration} · Set #{s.id}
        </span>
      </Link>
    ))
  ) : (
    <p>
      No saved sets yet. <Link to="/create-set">Create a set</Link>
    </p>
  );
}
