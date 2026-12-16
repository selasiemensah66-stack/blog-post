import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Label, TextInput } from "flowbite-react";
import { register, confirmCode, resendCode } from "../lib/auth.js";

export default function SignUp() {
  const [form, setForm] = useState({ email: "", password: "", username: "" });
  const [code, setCode] = useState("");
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null); setInfo(null); setLoading(true);
    try {
      const res = await register(form.email, form.password, form.username);
      if (res.nextStep?.signUpStep === "CONFIRM_SIGN_UP") {
        setNeedsConfirm(true);
      } else {
        navigate("/sign-in");
      }
    } catch (err) {
      setError(err.message || "Sign up failed");
    } finally { setLoading(false); }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError(null); setInfo(null); setLoading(true);
    try {
      await confirmCode(form.email, code.trim());
      setInfo("Email verified! Redirecting to sign in...");
      setTimeout(() => navigate("/sign-in"), 1200);
    } catch (err) {
      setError(err.message || "Invalid code. Try again.");
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    setError(null); setInfo(null); setResending(true);
    try {
      await resendCode(form.email);
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      setError(err.message || "Could not resend code");
    } finally { setResending(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {!needsConfirm ? (
        <form onSubmit={handleSignUp} className="w-full max-w-md flex flex-col gap-4 p-6 border rounded-xl shadow">
          <h1 className="text-2xl font-bold text-center">Sign Up</h1>
          {error && <Alert color="failure">{error}</Alert>}
          <div><Label>Username</Label>
            <TextInput required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div><Label>Email</Label>
            <TextInput type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div><Label>Password</Label>
            <TextInput type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <Button type="submit" disabled={loading} gradientDuoTone="purpleToPink">
            {loading ? "Creating..." : "Create account"}
          </Button>
          <p className="text-sm text-center">Have account? <Link to="/sign-in" className="text-blue-600">Sign in</Link></p>
        </form>
      ) : (
        <form onSubmit={handleConfirm} className="w-full max-w-md flex flex-col gap-4 p-6 border rounded-xl shadow">
          <h1 className="text-2xl font-bold text-center">Verify Your Email</h1>
          <p className="text-sm text-gray-600 text-center">
            We sent a 6-digit code to <strong>{form.email}</strong>
          </p>
          {error && <Alert color="failure">{error}</Alert>}
          {info && <Alert color="success">{info}</Alert>}
          <div>
            <Label>Verification code</Label>
            <TextInput
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              maxLength={6}
              style={{ textAlign: "center", letterSpacing: "0.5em", fontSize: "1.25rem" }}
            />
          </div>
          <Button type="submit" disabled={loading || code.length !== 6} gradientDuoTone="purpleToPink">
            {loading ? "Verifying..." : "Verify Email"}
          </Button>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">Didn't get the code?</span>
            <Button
              type="button"
              size="xs"
              outline
              disabled={resending}
              onClick={handleResend}
            >
              {resending ? "Sending..." : "Resend code"}
            </Button>
          </div>
          <p className="text-sm text-center">
            <Link to="/sign-in" className="text-blue-600">Back to sign in</Link>
          </p>
        </form>
      )}
    </div>
  );
}