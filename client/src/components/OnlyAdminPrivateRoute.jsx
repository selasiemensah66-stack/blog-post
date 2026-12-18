import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { getSessionUser } from "../lib/auth.js";
export default function OnlyAdminPrivateRoute() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      const u = await getSessionUser();
      if (cancelled) return;
      if (u || attempt >= 3) { setUser(u); return; }
      setTimeout(() => load(attempt + 1), 300);
    };
    load();
    return () => { cancelled = true; };
  }, []);
  if (user === undefined) return <p className="p-4">Checking session...</p>;
  if (!user) return <Navigate to="/sign-in" />;
  if (!user.isAdmin) return <Navigate to="/dashboard?tab=profile" />;
  return <Outlet />;
}