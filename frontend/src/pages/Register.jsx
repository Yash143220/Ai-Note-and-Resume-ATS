import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await register(name, email, password);
      navigate("/app/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-primary">Create account</h1>
        <p className="mt-1 text-sm text-slate-300">Build smarter study sessions</p>
        {error ? <p className="mt-3 text-sm text-accent">{error}</p> : null}

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <input
            className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
            placeholder="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <input
            className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button className="w-full" disabled={loading} type="submit">
            {loading ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-3 text-sm text-slate-300">
          Already registered? <Link className="font-semibold text-primary" to="/login">Login</Link>
        </p>
      </Card>
    </div>
  );
}
