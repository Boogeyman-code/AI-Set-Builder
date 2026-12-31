import { Link, useLoaderData } from "react-router-dom";
import GlassCard from "../components/cards/GlassCard";
import Entries from "../components/Entries";
export default function Dashboard() {
  const { notices, name, usage, total_sets, recent_sets, available } =
    useLoaderData();
  return (
    <>
      <div className="row">
        <h1>Welcome, {name}</h1>
        <Link className="cta" to="/create-set">
          + Create set
        </Link>
      </div>
      {usage.expires && (
        <p>
          {usage.beta ? "Beta ends" : "Cycle ends"}{" "}
          {new Date(usage.expires + "Z").toLocaleString()} · {usage.rollover}{" "}
          rolled-over credits
        </p>
      )}
      <div className="grid">
        {Object.entries({
          "Saved sets": total_sets,
          "Music credits": usage.credits,
          "Your plan": usage.plan,
          "AI generations left": !available
            ? 0
            : usage.remaining < 0
              ? "Unlimited"
              : usage.remaining,
        }).map(([key, value]) => (
          <GlassCard key={key}>
            {key}
            <h2>{value}</h2>
          </GlassCard>
        ))}
      </div>
      <div className="row">
        <h2>Recent sets</h2>
        <Link to="/library">View library</Link>
      </div>
      <Entries items={recent_sets} />
      <h2>Recent updates</h2>
      {notices.length ? (
        notices.map((n, i) => <p key={i}>{n}</p>)
      ) : (
        <p>Release decisions, earnings and support updates will appear here.</p>
      )}
    </>
  );
}
