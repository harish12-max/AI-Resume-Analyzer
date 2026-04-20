import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import useAuth from "../hooks/useAuth";
import { getAuthErrorMessage } from "../utils/firebaseAuthErrors";
import { validateEmail, validateName, validatePassword } from "../utils/validators";

function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) {
      nextErrors.name = "Name is required.";
    } else if (!validateName(name)) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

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
      await signup(formData.name.trim(), formData.email.trim(), formData.password);
      navigate("/dashboard", { replace: true });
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
          mode="signup"
          formData={formData}
          errors={errors}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onNavigate={() => navigate("/login")}
        />
        <p className="mt-4 text-center text-xs text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-indigo-600">
            Go to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
