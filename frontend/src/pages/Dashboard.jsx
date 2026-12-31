import { Link, useLoaderData } from "react-router-dom";
import GlassCard from "../components/cards/GlassCard";
import Entries from "../components/Entries";
export default function Dashboard() {
  const { name, usage, total_sets, recent_sets, available } = useLoaderData();
  return (
    <>
      <div className="row">
        <h1>Welcome, {name}</h1>
        <Link className="cta" to="/create-set">
          + Create set
        </Link>
      </div>
      <div className="grid">
        {Object.entries({
          "Saved sets": total_sets,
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
    </>
  );
}
