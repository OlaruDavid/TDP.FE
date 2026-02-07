import { useState } from "react";
import {
  TextField,
  Button,
  Stack,
  Typography,
  Link,
  Alert,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";

export default function Register({ setUser }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: form.email,
        password: form.password,
        firstName: form.firstName || null,
        lastName: form.lastName || null,
      };

      const res = await fetch("http://localhost:5278/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || "Register failed.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);

      setSuccess(`Account created for ${data.email}.`);
      // du-te unde vrei după register:
      navigate("/app");
    } catch (err) {
      setError(
        "Cannot reach backend. Is API running on http://localhost:5278 ?",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create account">
      <Stack component="form" spacing={2} onSubmit={onSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <TextField
          label="First name"
          name="firstName"
          value={form.firstName}
          onChange={onChange}
          fullWidth
        />
        <TextField
          label="Last name"
          name="lastName"
          value={form.lastName}
          onChange={onChange}
          fullWidth
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={onChange}
          fullWidth
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          fullWidth
        />
        <TextField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={onChange}
          fullWidth
        />

        <Button
          variant="contained"
          size="large"
          type="submit"
          disabled={loading}
        >
          {loading ? "Creating..." : "Register"}
        </Button>

        <Typography variant="body2" align="center">
          Already have an account?{" "}
          <Link component={RouterLink} to="/login">
            Sign in
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
