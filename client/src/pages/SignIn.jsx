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
      if (user && user.isAdmin) {
        if (host !== "admin.oswaldmens.com") {
          window.location.href = "https://admin.oswaldmens.com/dashboard?tab=dash";
          return;
        }
        navigate("/dashboard?tab=dash");
        return;
      }
      if (host !== "user.oswaldmens.com") {
        window.location.href = "https://user.oswaldmens.com/dashboard?tab=profile";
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
