import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { getSessionUser } from "../lib/auth.js";

export default function PrivateRoute() {
  const [user, setUser] = useState(undefined);
  useEffect(() => { getSessionUser().then(setUser); }, []);
  if (user === undefined) return <p className="p-4">Checking session...</p>;
  return user ? <Outlet /> : <Navigate to="/sign-in" />;
}