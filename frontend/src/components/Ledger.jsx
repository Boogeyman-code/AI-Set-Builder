import { download } from "../services/performance";
export default function Ledger({ rows }) {
  const total = rows.reduce((s, r) => s + r.paise, 0);
  function csv() {
    const columns = Object.keys(rows[0]);
    download(
      [
        columns.join(","),
        ...rows.map((r) => columns.map((c) => r[c]).join(",")),
      ].join("\r\n"),
      "acquisitions.csv",
    );
  }
  return (
    <section className="panel">
      <small>PRODUCER LEDGER · UNSETTLED</small>
      <h2>₹{(total / 100).toFixed(2)} accrued</h2>
      <p>
        {rows.length} acquisitions · {rows.filter((r) => r.beta).length} trial
        downloads. Test downloads earn ₹0. This is a record of earnings only.
        Payouts are disabled.
      </p>
      {rows.length > 0 && (
        <button type="button" onClick={csv}>
          Export ledger CSV
        </button>
      )}
      {rows.map((r) => (
        <p key={r.id}>
          {r.created.slice(0, 10)} · #{r.track}{" "}
          {r.producer && " · Producer " + r.producer} ·{" "}
          {r.beta ? "Trial" : r.credits + " credits"} · ₹
          {(r.paise / 100).toFixed(2)}
        </p>
      ))}
    </section>
  );
}
