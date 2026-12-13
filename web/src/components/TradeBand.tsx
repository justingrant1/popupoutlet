import Link from "next/link";

/** "Planning a project?" band shown above the footer on shop pages (from the approved design). */
export default function TradeBand() {
  return (
    <section id="trade">
      <div className="wrap trade-inner">
        <div>
          <h2>Planning a project?</h2>
          <p>Send us your model, finish and quantity for a trade or bulk quote.</p>
        </div>
        <Link className="btn dark" href="/trade">Request trade pricing</Link>
      </div>
    </section>
  );
}
