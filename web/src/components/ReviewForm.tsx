"use client";

import { useState } from "react";

type Props = { handle: string; productTitle: string };

export default function ReviewForm({ handle, productTitle }: Props) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | "published" | "pending">(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!rating) {
      setError("Please choose a star rating.");
      return;
    }
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle,
          rating,
          author: f.get("author"),
          email: f.get("email"),
          title: f.get("title"),
          body: f.get("body"),
          website: f.get("website"), // honeypot
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setDone(data.status === "published" ? "published" : "pending");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="review-form-done" role="status">
        <strong>Thank you for your review!</strong>
        <p>
          {done === "published"
            ? "Your verified-buyer review is live â€” it will appear on this page shortly."
            : "We'll publish it after a quick moderation check."}
        </p>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn btn-ghost-dark" onClick={() => setOpen(true)}>
        Write a review
      </button>
    );
  }

  const shown = hover || rating;

  return (
    <form className="review-form" onSubmit={onSubmit} noValidate>
      <h3>Review {productTitle}</h3>

      <div className="rf-field">
        <span className="rf-label">Your rating</span>
        <div className="star-picker" role="radiogroup" aria-label="Star rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={n <= shown ? "on" : ""}
              onMouseEnter={() => setHover(n)}
              onClick={() => setRating(n)}
            >
              â˜…
            </button>
          ))}
        </div>
      </div>

      <div className="rf-row">
        <label className="rf-field">
          <span className="rf-label">Name</span>
          <input name="author" type="text" maxLength={60} required autoComplete="name" />
        </label>
        <label className="rf-field">
          <span className="rf-label">Email (never published)</span>
          <input name="email" type="email" maxLength={200} required autoComplete="email" />
        </label>
      </div>

      <label className="rf-field">
        <span className="rf-label">Review title</span>
        <input name="title" type="text" maxLength={120} required />
      </label>

      <label className="rf-field">
        <span className="rf-label">Your review</span>
        <textarea name="body" rows={5} maxLength={3000} required />
      </label>

      {/* Honeypot â€” hidden from people, irresistible to bots. */}
      <div className="rf-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="muted rf-note">
        Use the email from your order and your review is marked â€œVerified buyerâ€ and published
        right away. Other reviews are published after moderation.
      </p>

      {error && (
        <div className="rf-error" role="alert">
          {error}
        </div>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <button type="submit" className="btn dark" disabled={busy}>
          {busy ? "Submittingâ€¦" : "Submit review"}
        </button>
        <button type="button" className="btn btn-ghost-dark" onClick={() => setOpen(false)} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
