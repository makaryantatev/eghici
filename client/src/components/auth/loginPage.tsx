import { useState } from "react";
import type { FormEvent } from "react";
import { login } from "../../../lib/api.ts";
import "../../assets/css/auth.css";

type Props = {
  onSuccess?: () => void;
};

export default function LoginPage({ onSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      if (onSuccess) onSuccess();
      else window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Չհաջողվեց մուտք գործել");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={handleSubmit}>
        <h1 className="auth__title">Մուտք</h1>

        <label className="auth__label">
          Էլ. փոստ
          <input
            className="auth__input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="auth__label">
          Գաղտնաբառ
          <input
            className="auth__input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="auth__error">{error}</p>}

        <button className="auth__button" type="submit" disabled={loading}>
          {loading ? "Սպասեք..." : "Մուտք գործել"}
        </button>
      </form>
    </section>
  );
}