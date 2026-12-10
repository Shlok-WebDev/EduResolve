import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const roles = [
  {
    id: "student",
    label: "Student",
    description: "Report and track complaints",
  },
  {
    id: "cell",
    label: "Cell Personnel",
    description: "Review assigned cases",
  },
  {
    id: "admin",
    label: "Administrator",
    description: "Manage the complete system",
  },
];

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (role === "student" && (identifier !== "Shlok1" || password !== "shlok")) {
      setError("Invalid student credentials.");
      return;
    }
    if (role === "cell" && (identifier !== "Shlok2" || password !== "shlok")) {
      setError("Invalid cell personnel credentials.");
      return;
    }
    if (role === "admin" && (identifier !== "Shlok2" || password !== "shlok")) {
      setError("Invalid administrator credentials.");
      return;
    }

    setError("");
    if (remember) {
      localStorage.setItem("eduresolve-role", role);
      localStorage.setItem("eduresolve-user", identifier);
    } else {
      localStorage.removeItem("eduresolve-role");
      localStorage.removeItem("eduresolve-user");
    }
    navigate("/dashboard", { state: { role, identifier } });
  };

  const roleName =
    roles.find((item) => item.id === role)?.label || "EduResolve";

  return (
    <main className="login-page">
      <section className="brand-panel" aria-label="EduResolve introduction">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z" />
              <path d="M6.5 10v5.2c0 1.7 2.5 3.8 5.5 3.8s5.5-2.1 5.5-3.8V10" />
              <path d="M20.5 8v6" />
            </svg>
          </div>
          <span>EduResolve</span>
        </div>

        <div className="brand-content">
          <p className="eyebrow">AICTE Complaint Management</p>
          <h1>Resolve concerns.<br />Strengthen institutions.</h1>
          <p className="brand-description">
            One secure platform for transparent complaint monitoring,
            case tracking, and institutional accountability.
          </p>
        </div>

        <div className="system-status">
          <span className="status-dot" aria-hidden="true"></span>
          System operational
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-heading">
            <p>Welcome to EduResolve</p>
            <h2>Sign in to your account</h2>
          </div>

          <fieldset className="role-selector">
            <legend>Select your role</legend>
            <div className="role-grid">
              {roles.map((item) => (
                <button
                  className={`role-option ${role === item.id ? "active" : ""}`}
                  type="button"
                  key={item.id}
                  onClick={() => setRole(item.id)}
                  aria-pressed={role === item.id}
                  aria-label={`${item.label}: ${item.description}`}
                >
                  <span className="role-radio" aria-hidden="true"></span>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <form className="login-form" onSubmit={handleSubmit}>
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}
            <label htmlFor="identifier">
              {role === "student" ? "Student ID / Email" : "Official Email"}
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder={role === "student" ? "Enter student ID or email" : "name@institution.gov.in"}
              required
            />

            <div className="password-heading">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="text-button"
                onClick={() => alert("Password reset link has been requested.")}
              >
                Forgot password?
              </button>
            </div>
            <div className="password-input">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Keep me signed in</span>
            </label>

            <button className="sign-in-button" type="submit">
              Sign in as {roleName}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="support-text">
            Need help? <a href="mailto:support@eduresolve.in">Contact support</a>
          </p>
        </div>
      </section>
    </main>
  );
}
