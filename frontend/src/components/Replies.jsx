import useAction from "../services/useAction";
import api from "../services/api";
export default function Replies({ ticket }) {
  const { busy, message, run } = useAction();
  function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const text = new FormData(form).get("message");
    run(async () => {
      await api.post("/feedback/" + ticket.id + "/reply", { message: text });
      form.reset();
    }, "Reply sent");
  }
  return (
    <details>
      <summary>Conversation · {ticket.replies.length} replies</summary>
      {ticket.replies.map((r) => (
        <p key={r.id}>
          <strong>{r.staff ? "Support" : "Member"}</strong> · {r.message}
        </p>
      ))}
      <form onSubmit={send}>
        <label>
          Reply
          <textarea name="message" maxLength={1500} required />
        </label>
        <button disabled={busy}>Send reply</button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
