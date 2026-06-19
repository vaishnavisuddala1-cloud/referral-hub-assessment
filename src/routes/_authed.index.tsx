import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  fetchReferrals,
  formatDate,
  formatUSD,
  clearToken,
} from "@/lib/api";

export const Route = createFileRoute("/_authed/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Go Business" },
      { name: "description", content: "Track your referrals, earnings, and share your referral link." },
    ],
  }),
  component: Dashboard,
});

type Referral = {
  id: string | number;
  name?: string;
  service?: string;
  serviceName?: string;
  date?: string;
  createdAt?: string;
  profit?: number;
  amount?: number;
};

type Metric = { label?: string; title?: string; value?: string | number; unit?: string };

type ServiceSummaryRow = {
  service: string;
  yourReferrals: number;
  activeReferrals: number;
  totalEarnings: number;
};

const PAGE_SIZE = 10;

function getName(r: Referral) {
  return r.name ?? "—";
}
function getService(r: Referral) {
  return r.service ?? r.serviceName ?? "—";
}
function getDate(r: Referral) {
  return r.date ?? r.createdAt ?? "";
}
function getProfit(r: Referral): number {
  return Number(r.profit ?? r.amount ?? 0) || 0;
}

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetchReferrals({ search: debounced || undefined, sort })
      .then((res) => {
        if (!alive) return;
        setData(res?.data ?? res);
        setPage(1);
      })
      .catch((e) => {
  if (!alive) return;

  if (
    e.message.includes("401") ||
    e.message.toLowerCase().includes("unauthorized")
  ) {
    clearToken();
    navigate({ to: "/login" });
    return;
  }

  setError(e.message);
})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [debounced, sort]);

  const referrals: Referral[] = useMemo(() => {
    const list = data?.referrals ?? data?.items ?? data?.results ?? (Array.isArray(data) ? data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);

  const metrics: Metric[] = useMemo(() => {
    const m = data?.metrics ?? [];
    return Array.isArray(m) ? m : [];
  }, [data]);

  const serviceSummary: ServiceSummaryRow[] = useMemo(() => {
    if (Array.isArray(data?.serviceSummary)) return data.serviceSummary;
    // derive from referrals
    const map = new Map<string, ServiceSummaryRow>();
    for (const r of referrals) {
      const svc = getService(r);
      const cur = map.get(svc) ?? { service: svc, yourReferrals: 0, activeReferrals: 0, totalEarnings: 0 };
      cur.yourReferrals += 1;
      cur.activeReferrals += 1;
      cur.totalEarnings += getProfit(r);
      map.set(svc, cur);
    }
    return Array.from(map.values());
  }, [data, referrals]);

  const referralLink: string = data?.referralLink ?? data?.shareLink ?? "https://gobusiness.example/ref/your-code";
  const referralCode: string = data?.referralCode ?? data?.code ?? "GOBIZ-CODE";

  const totalPages = Math.max(1, Math.ceil(referrals.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, referrals.length);
  const pageRows = referrals.slice(start, end);

  const copy = async (text: string, what: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  };

  return (
    <main className="gb-main">
      <div className="gb-container">
        <header className="gb-page-head">
          <h1>Referral Dashboard</h1>
          <p>Monitor your referrals, earnings, and share your code with new clients.</p>
        </header>

       {/* Overview Metrics */}
<section aria-labelledby="overview-h" className="gb-section">
  <h2 id="overview-h" className="gb-section-title">Overview</h2>

  {loading ? (
    <div className="gb-metric-grid">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="gb-card gb-skel gb-skel-card" />
      ))}
    </div>
  ) : (
    <div className="gb-metric-grid">
      {metrics.length > 0 ? (
        metrics.map((m, i) => (
          <div className="gb-card gb-metric" key={i}>
            <div className="gb-metric-label">
              {m.label ?? m.title}
            </div>

            <div className="gb-metric-value">
              {typeof m.value === "number"
                ? formatUSD(m.value)
                : String(m.value ?? "—")}
            </div>
          </div>
        ))
      ) : (
        <div>Please sign in to view dashboard data.</div>
      )}
    </div>
  )}
</section>

        {/* Service Summary */}
        <section aria-labelledby="svc-h" className="gb-section">
          <h2 id="svc-h" className="gb-section-title">Service Summary</h2>
          <div className="gb-card gb-table-wrap">
            <table className="gb-table">
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">Your Referrals</th>
                  <th scope="col">Active Referrals</th>
                  <th scope="col">Total Ref. Earnings</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={4}><div className="gb-skel gb-skel-row" /></td>
                    </tr>
                  ))
                ) : serviceSummary.length === 0 ? (
                  <tr><td colSpan={4} className="gb-empty">No services yet.</td></tr>
                ) : (
                  serviceSummary.map((row, i) => (
                    <tr key={i}>
                      <td>{row.service}</td>
                      <td>{row.yourReferrals}</td>
                      <td>{row.activeReferrals}</td>
                      <td>{formatUSD(row.totalEarnings)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Share Referral */}
        <section aria-labelledby="share-h" className="gb-section">
          <h2 id="share-h" className="gb-section-title">Share Your Referral</h2>
          <div className="gb-share-grid">
            <div className="gb-card gb-share">
              <label htmlFor="ref-link" className="gb-share-label">Referral Link</label>
              <div className="gb-share-row">
                <input id="ref-link" readOnly value={referralLink} />
                <button type="button" className="gb-btn gb-btn-primary" onClick={() => copy(referralLink, "link")}>
                  {copied === "link" ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
            <div className="gb-card gb-share">
              <label htmlFor="ref-code" className="gb-share-label">Referral Code</label>
              <div className="gb-share-row">
                <input id="ref-code" readOnly value={referralCode} />
                <button type="button" className="gb-btn gb-btn-primary" onClick={() => copy(referralCode, "code")}>
                  {copied === "code" ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* All Referrals */}
        <section aria-labelledby="all-h" className="gb-section">
          <div className="gb-section-head">
            <h2 id="all-h" className="gb-section-title">All Referrals</h2>
            <div className="gb-controls">
              <div className="gb-field gb-field-inline">
                <label htmlFor="search" className="gb-sr-only">Search referrals</label>
                <input
                  id="search"
                  type="search"
                  placeholder="Name or service…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="gb-field gb-field-inline">
                <label htmlFor="sort" className="gb-sr-only">Sort</label>
                <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as "asc" | "desc")}>
                  <option value="desc">Newest first</option>
                  <option value="asc">Oldest first</option>
                </select>
              </div>
            </div>
          </div>

          <div className="gb-card gb-table-wrap">
            {error ? (
              <div role="alert" className="gb-alert gb-alert-pad">{error}</div>
            ) : (
              <table className="gb-table gb-table-clickable">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Service</th>
                    <th scope="col">Date</th>
                    <th scope="col" className="gb-num">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}><td colSpan={4}><div className="gb-skel gb-skel-row" /></td></tr>
                    ))
                  ) : pageRows.length === 0 ? (
                    <tr><td colSpan={4} className="gb-empty">No referrals found.</td></tr>
                  ) : (
                    pageRows.map((r) => (
                      <tr
                        key={String(r.id)}
                        tabIndex={0}
                        role="link"
                        onClick={() => navigate({ to: "/referral/$id", params: { id: String(r.id) } })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            navigate({ to: "/referral/$id", params: { id: String(r.id) } });
                          }
                        }}
                      >
                        <td>{getName(r)}</td>
                        <td>{getService(r)}</td>
                        <td>{formatDate(getDate(r))}</td>
                        <td className="gb-num">{formatUSD(getProfit(r))}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {!loading && !error && referrals.length > 0 && (
            <div className="gb-pagination">
              <span className="gb-pagination-info">
                Showing {start + 1}–{end} of {referrals.length} entries
              </span>
              <div className="gb-pagination-controls" role="navigation" aria-label="Pagination">
                <button
                  type="button"
                  className="gb-btn gb-btn-ghost"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, i) => {
                  const n = i + 1;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-current={n === currentPage ? "page" : undefined}
                      className={`gb-page-num${n === currentPage ? " gb-page-num-active" : ""}`}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="gb-btn gb-btn-ghost"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function defaultMetrics(referrals: Referral[]): Metric[] {
  const total = referrals.length;
  const earnings = referrals.reduce((s, r) => s + getProfit(r), 0);
  return [
    { label: "Total Referrals", value: total },
    { label: "Active Referrals", value: total },
    { label: "Total Earnings", value: earnings, unit: "USD" },
    { label: "Avg. Profit", value: total ? Math.round(earnings / total) : 0, unit: "USD" },
  ];
}
