import React, { useState } from "react";
import "./Registration.css";

function Registration({ onSubmit, onGoToLogin }) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    role: "Employee"
  });

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (form.password !== form.confirm_password) {
      setMessage("Password does not match!");
      return;
    }

    if (form.password.length < 6) {
      setMessage("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            password: form.password,
            role: form.role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed!");
      }

      setSuccess(true);
      setMessage("Registration Successfully! Please Login.");

      setTimeout(() => {
        if (onSubmit) {
          onSubmit(data.employee);
        }
      }, 1500);

    } catch (error) {
      setSuccess(false);
      setMessage(error.message || "Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-container">
      <form className="registration-box" onSubmit={handleSubmit}>

        <h2>Employee Registration</h2>

        <input
          type="text"
          name="full_name"
          placeholder="Enter Full Name"
          value={form.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="confirm_password"
          placeholder="Confirm Password"
          value={form.confirm_password}
          onChange={handleChange}
          required
        />

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
        >
          <option value="Employee">Employee</option>
          <option value="Manager">Manager</option>
        </select>

        {message && (
          <p style={{
            color: success ? "green" : "red",
            textAlign: "center"
          }}>
            {message}
          </p>
        )}

        <button type="submit" disabled={loading || success}>
          {loading ? "Registering..." : "Register Employee"}
        </button>

        <div className="register-login">
          Already have an account?

          <button
            type="button"
            onClick={onGoToLogin}
          >
            Login
          </button>
        </div>

      </form>
    </div>
  );
}

export default Registration;