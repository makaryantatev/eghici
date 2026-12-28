import { useState } from "react";
import type { FormEvent } from "react";
import { register } from "../../../lib/api.ts";
import "../../assets/css/auth.css";

type Props = {
  onSuccess?: () => void;
};

export default function RegisterPage({ onSuccess }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Գաղտնաբառերը չեն համընկնում");
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      if (onSuccess) onSuccess();
      else window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Չհաջողվեց գրանցվել");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <form className="auth__card" onSubmit={handleSubmit}>
        <h1 className="auth__title">Գրանցում</h1>

        <label className="auth__label">
          Անուն
          <input
            className="auth__input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>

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
            autoComplete="new-password"
            required
          />
        </label>

        <label className="auth__label">
          Կրկնել գաղտնաբառը
          <input
            className="auth__input"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
          />
        </label>

        {error && <p className="auth__error">{error}</p>}

        <button className="auth__button" type="submit" disabled={loading}>
          {loading ? "Սպասեք..." : "Գրանցվել"}
        </button>
      </form>
    </section>
  );
}