import { Link, useNavigate } from "@tanstack/react-router";
import { clearToken } from "@/lib/api";

export function Navbar() {
  const navigate = useNavigate();
  const handleLogout = () => {
    clearToken();
    navigate({ to: "/login" });
  };
  return (
    <header className="gb-nav">
      <div className="gb-nav-inner">
        <Link to="/" className="gb-logo" aria-label="Go Business home">
          <span className="gb-logo-mark">GB</span>
          <span className="gb-logo-text">Go Business</span>
        </Link>
        <nav className="gb-nav-links" aria-label="Primary">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "gb-nav-link gb-nav-link-active" }} className="gb-nav-link">
            Try For Free
          </Link>
          <button
  type="button"
  onClick={handleLogout}
  className="gb-btn gb-btn-logout"
>
  Log out
</button>
        </nav>
      </div>
    </header>
  );
}
