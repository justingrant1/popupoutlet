import { publishedReviews, type RatingSummary } from "@/lib/supabase";
import ReviewForm from "./ReviewForm";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return <span className="stars">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default async function Reviews({
  handle,
  title,
  summary,
}: {
  handle: string;
  title: string;
  summary?: RatingSummary;
}) {
  const reviews = await publishedReviews(handle);

  if (!reviews.length) {
    return (
      <div className="container reviews" id="reviews">
        <h2>Customer reviews</h2>
        <p className="muted" style={{ marginBottom: 16 }}>
          There are no reviews yet. Bought this product? Be the first to share your experience.
        </p>
        <ReviewForm handle={handle} productTitle={title} />
      </div>
    );
  }

  const avg = summary?.rating ?? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length;
  const count = summary?.count ?? reviews.length;

  return (
    <div className="container reviews" id="reviews">
      <h2>Customer reviews</h2>
      <div className="review-summary">
        <div className="big">{avg.toFixed(1)}</div>
        <div>
          <Stars rating={avg} />
          <div className="muted">
            {count} review{count === 1 ? "" : "s"}
          </div>
        </div>
      </div>
      {reviews.map((r) => (
        <div className="review" key={r.id}>
          <div className="top">
            <span className="author">{r.author}</span>
            {r.verified && <span className="verified">✓ Verified buyer</span>}
          </div>
          <Stars rating={r.rating} />
          <div className="rtitle">{r.title}</div>
          <div className="rbody">{r.body}</div>
          {r.created_at && (
            <div className="date">{new Date(r.created_at).toLocaleDateString("en-US")}</div>
          )}
        </div>
      ))}
      <div style={{ marginTop: 24 }}>
        <ReviewForm handle={handle} productTitle={title} />
      </div>
    </div>
  );
}

