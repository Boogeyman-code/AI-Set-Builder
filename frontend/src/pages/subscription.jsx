import { useLoaderData, useOutletContext } from "react-router-dom";
export default function Subscription() {
  const plans = useLoaderData(),
    { usage } = useOutletContext();
  return (
    <div className="workspace">
      <small>MEMBERSHIP</small>
      <h1>Choose your set size</h1>
      <p>
        Preview prices in INR exclude applicable GST. Checkout is disabled. Beta
        access is by invitation.
      </p>
      <div className="grid">
        {plans.map((p) => (
          <section className="panel" key={p.name}>
            <small>
              {p.name === usage.plan
                ? "CURRENT PLAN"
                : p.name === "Pro"
                  ? "FEATURED"
                  : "DJ PLAN"}
            </small>
            <h2>{p.name}</h2>
            <strong className="price">
              ₹{p.price.toLocaleString("en-IN")}
            </strong>
            {p.price > 0 && " / month"}
            <p>
              {p.limit} AI {p.limit === 1 ? "set for life" : "sets per month"} ·{" "}
              {p.credits} credits
            </p>
            {p.features.map((f) => (
              <p key={f}>{f}</p>
            ))}
            {p.price > 0 && (
              <small>
                Launch ₹{p.launch} / month · Annual ₹{p.annual}
              </small>
            )}
          </section>
        ))}
      </div>
      <p>
        One credit covers up to ₹50 of a release price. Music acquisitions use
        credits separately from AI generations. Monthly credits carry over for
        one additional cycle within an annual pass.
      </p>
    </div>
  );
}
