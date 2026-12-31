import { useLoaderData } from "react-router-dom";
import GlassCard from "../components/cards/GlassCard";
export default function Subscription() {
  const plans = useLoaderData();
  return (
    <>
      <h1>Plans</h1>
      <p>Paid subscriptions are unavailable for purchase.</p>
      <div className="grid">
        {plans.map((p) => (
          <GlassCard key={p.name}>
            <h2>{p.name}</h2>
            <strong>
              ₹{p.price} / {p.billing_cycle}
            </strong>
            {p.features.map((f) => (
              <p key={f}>{f}</p>
            ))}
          </GlassCard>
        ))}
      </div>
    </>
  );
}
