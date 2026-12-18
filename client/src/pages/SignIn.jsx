import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Label, TextInput } from "flowbite-react";
import { login } from "../lib/auth.js";
import { useDispatch } from "react-redux";
import { loadUser } from "../redux/user/userSlice.jsx";

export default function SignIn() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form.email, form.password);
      const user = await dispatch(loadUser()).unwrap();
      const host = window.location.hostname;
      const adminHost = (import.meta.env.VITE_ADMIN_URL ? new URL(import.meta.env.VITE_ADMIN_URL).hostname : "admin.oswaldmens.com");
      const userHost = (import.meta.env.VITE_USER_URL ? new URL(import.meta.env.VITE_USER_URL).hostname : "user.oswaldmens.com");

      if (user && user.isAdmin) {
        // Admin on the wrong subdomain: sign out and send to admin sign-in page
        if (host !== adminHost && host !== "localhost") {
          window.location.replace((import.meta.env.VITE_ADMIN_URL || "https://admin.oswaldmens.com") + "/sign-in");
          return;
        }
        navigate("/dashboard?tab=dash");
        return;
      }

      if (host !== userHost && host !== "localhost") {
        window.location.replace((import.meta.env.VITE_USER_URL || "https://user.oswaldmens.com") + "/sign-in");
        return;
      }
      navigate("/dashboard?tab=profile");
    } catch (err) {
      setError(err.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col gap-4 p-6 border rounded-xl shadow">
        <h1 className="text-2xl font-bold text-center">Sign In</h1>
        {error && <Alert color="failure">{error}</Alert>}
        <div><Label>Email</Label>
          <TextInput type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div><Label>Password</Label>
          <TextInput type="password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <Button type="submit" disabled={loading} gradientDuoTone="purpleToBlue">
          {loading ? "Signing in..." : "Sign In"}
        </Button>
        <p className="text-sm text-center">No account? <Link to="/sign-up" className="text-blue-600">Sign up</Link></p>
      </form>
    </div>
  );
}