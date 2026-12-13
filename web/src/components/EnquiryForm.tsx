"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";

type Kind = "contact" | "trade";

const TOPICS: [string, string][] = [
  ["product", "Product question"],
  ["shipping", "Shipping or tracking"],
  ["return", "Return request"],
  ["damage", "Damaged or defective item"],
  ["warranty", "Warranty claim"],
  ["privacy", "Privacy request"],
  ["other", "Other question"],
];

/**
 * Contact + trade form from the approved design, wired to POST /api/contact (validation, honeypot,
 * rate limit, Supabase storage, Resend notification) with explicit success and error states.
 */
export default function EnquiryForm({ kind }: { kind: Kind }) {
  const { items } = useCart();
  const { products } = useStore();
  const [topic, setTopic] = useState("product");
  const [prefillCart, setPrefillCart] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const [started] = useState(() => Date.now());

  // ?topic= / ?model=SKU / ?cart=1 are read on the client so /contact and /trade stay fully static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("topic");
    if (t && TOPICS.some(([v]) => v === t)) setTopic(t);
    const sku = q.get("model");
    if (kind === "contact" && sku) {
      const hit = products.flatMap((p) => p.variants.map((v) => ({ p, v }))).find(({ v }) => v.sku === sku);
      if (hit) setMessage("I have a question about the " + hit.p.name + " (" + hit.v.sku + ").\n\n");
    }
    if (kind === "trade" && q.get("cart") === "1") setPrefillCart(true);
  }, [kind, products]);

  const cartText = items
    .map((i) => [`${i.qty} × ${i.title}`, i.variant, i.sku].filter(Boolean).join(" · "))
    .join("\n");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setFieldErrors({});
    const f = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {
      kind,
      name: f.get("name"),
      email: f.get("email"),
      phone: f.get("phone"),
      message: f.get("message"),
      website: f.get("website"), // honeypot
      elapsed: Date.now() - started, // very fast submits are treated as bots
      page: window.location.pathname,
    };
    if (kind === "contact") {
      payload.topic = f.get("topic");
      payload.order = f.get("order");
    } else {
      payload.project = f.get("project");
      payload.model = f.get("model");
      payload.quantity = f.get("quantity");
    }
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDone(true);
      } else {
        if (data.fields) setFieldErrors(data.fields);
        setError(data.error || "Something went wrong. Please try again, or email us directly.");
      }
    } catch {
      setError("Network problem. Please try again, or email support@popupoutlet.com.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div id="enquiry" className="form-done" role="status">
        <h2>Thank you — we have your message</h2>
        <p>
          {kind === "trade"
            ? "Our team will review your project and reply with trade pricing, usually within one business day."
            : "We usually reply within one business day."}
        </p>
      </div>
    );
  }

  const fe = (k: string) =>
    fieldErrors[k] ? <span className="field-error" role="alert">{fieldErrors[k]}</span> : null;

  return (
    <form id="enquiry" data-kind={kind} onSubmit={onSubmit} noValidate>
      <h2>{kind === "trade" ? "Request a quote" : "Email our team"}</h2>

      {kind === "contact" ? (
        <>
          <label>
            What do you need help with?
            <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {TOPICS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Order number <small>(if available)</small>
            <input name="order" maxLength={70} placeholder="Order number" />
          </label>
        </>
      ) : (
        <>
          <label>
            Company or project
            <input name="project" placeholder="Project name" required maxLength={100} />
            {fe("project")}
          </label>
          <label>
            Model and finish
            <input name="model" placeholder="e.g. V16 in black" maxLength={140} />
          </label>
          <label>
            Quantity
            <input type="number" min={1} max={100000} name="quantity" placeholder="Number of units" />
            {fe("quantity")}
          </label>
        </>
      )}

      <div className="row2">
        <label>
          Your name
          <input name="name" autoComplete="name" required maxLength={100} />
          {fe("name")}
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={200} />
          {fe("email")}
        </label>
      </div>
      <label>
        Phone <small>(optional)</small>
        <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </label>
      <label>
        Message
        <textarea
          name="message"
          placeholder="How can we help?"
          rows={4}
          maxLength={2000}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        {fe("message")}
      </label>
      {kind === "trade" && prefillCart && items.length > 0 && !message && (
        <button
          type="button"
          className="link"
          onClick={() => setMessage(`I’d like a quote for the following products.\n\n${cartText}`)}
        >
          Add the items in my cart to this message
        </button>
      )}

      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      <button type="submit" className="btn gold" disabled={busy}>
        {busy ? "Sending…" : kind === "trade" ? "Send quote request" : "Send message"}
      </button>
      <small>We reply by email, usually within one business day.</small>
    </form>
  );
}
