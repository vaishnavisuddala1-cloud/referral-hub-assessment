import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { getToken } from "@/lib/api";
import { Footer } from "@/components/ui/Footer";


export const Route = createFileRoute("/_authed")({
  beforeLoad: () => {

    const token = getToken();

    if (!token) {
      throw redirect({
        to: "/login",
      });
    }
  },

  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <div className="gb-app">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}