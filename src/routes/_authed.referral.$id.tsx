import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchReferrals, formatDate, formatUSD } from "@/lib/api";

export const Route = createFileRoute("/_authed/referral/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Referral ${params.id} — Go Business` },
      { name: "description", content: "Referral details on Go Business." },
    ],
  }),
  component: ReferralDetails,
});

function ReferralDetails() {
  const { id } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchReferrals({ id })
      .then((res) => {
        if (!alive) return;
        const payload = res?.data ?? res;
        const referral = Array.isArray(payload)
          ? payload[0]
          : payload?.referral ?? (Array.isArray(payload?.referrals) ? payload.referrals[0] : payload);
        setData(referral ?? null);
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <main className="gb-main">
      <div className="gb-container gb-container-narrow">
        <Link to="/" className="gb-back">← Back to dashboard</Link>

        <div className="gb-card gb-detail">
          <h1 className="gb-detail-title">Referral Details</h1>

          {loading ? (
            <div className="gb-detail-grid">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="gb-skel gb-skel-row" />
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="gb-alert">{error}</div>
          ) : !data ? (
            <p className="gb-empty">Referral not found</p>
          ) : (
            <dl className="gb-detail-grid">
              <div><dt>Referral ID</dt><dd>{String(data.id ?? id)}</dd></div>
              <div><dt>Name</dt><dd>{data.name ?? "—"}</dd></div>
              <div><dt>Service Name</dt><dd>{data.service ?? data.serviceName ?? "—"}</dd></div>
              <div><dt>Date</dt><dd>{formatDate(data.date ?? data.createdAt ?? "")}</dd></div>
              <div><dt>Profit</dt><dd>{formatUSD(Number(data.profit ?? data.amount ?? 0))}</dd></div>
            </dl>
          )}
        </div>
      </div>
    </main>
  );
}
