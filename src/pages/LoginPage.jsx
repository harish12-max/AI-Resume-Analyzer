import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import useAuth from "../hooks/useAuth";
import { getAuthErrorMessage } from "../utils/firebaseAuthErrors";
import { validateEmail, validatePassword } from "../utils/validators";

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = useMemo(
    () => location.state?.from?.pathname || "/dashboard",
    [location.state]
  );

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  }

  function validateForm() {
    const nextErrors = {};
    const email = formData.email.trim();

    if (!email) {
      nextErrors.email = "Email is required.";
    } else if (!validateEmail(email)) {
      nextErrors.email = "Please enter a valid email.";
    }

    if (!formData.password) {
      nextErrors.password = "Password is required.";
    } else if (!validatePassword(formData.password)) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      await login(formData.email.trim(), formData.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        general: getAuthErrorMessage(error),
      }));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <AuthForm
          mode="login"
          formData={formData}
          errors={errors}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onNavigate={() => navigate("/signup")}
        />
        <p className="mt-4 text-center text-xs text-slate-500">
          New here?{" "}
          <Link to="/signup" className="font-medium text-indigo-600">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
