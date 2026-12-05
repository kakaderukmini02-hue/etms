import React, { useState } from "react";
import "./Login.css";

const API_URL = "http://127.0.0.1:5000";

function Login({ onRegister, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid Email or Password!");
      }

      setMessage("Login Successfully!");

      if (onLoginSuccess) {
        onLoginSuccess(data);
      }

    } catch (error) {
      setMessage(error.message || "Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">ETMS</div>

        <h2>Welcome Back!</h2>

        <p className="login-subtitle">
          Login to your Employee Account
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Login"}
          </button>

        </form>

        {message && (
          <p className="login-message">{message}</p>
        )}

        <div className="login-switch">
          Don't have an account?

          <button
            type="button"
            onClick={onRegister}
          >
            Register
          </button>
        </div>

      </div>
    </div>
  );
}

export default Login;