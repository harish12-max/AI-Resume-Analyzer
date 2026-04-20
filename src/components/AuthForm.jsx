function AuthForm({
  mode,
  formData,
  errors,
  isSubmitting,
  onChange,
  onSubmit,
  onNavigate,
}) {
  const title = mode === "login" ? "Welcome back" : "Create your account";
  const buttonLabel = mode === "login" ? "Login" : "Sign up";
  const switchText =
    mode === "login"
      ? "Don't have an account? Create one"
      : "Already have an account? Login";

  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-semibold text-slate-900">
        {title}
      </h1>
      <p className="mb-6 text-sm text-slate-600">
        AI Resume Analyzer & Skill Gap Finder
      </p>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {mode === "signup" ? (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={formData.name || ""}
              onChange={onChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              placeholder="Your full name"
            />
            {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={onChange}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            placeholder="you@example.com"
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={formData.password}
            onChange={onChange}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            placeholder="At least 6 characters"
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">{errors.password}</p>
          ) : null}
        </div>

        {errors.general ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {errors.general}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {isSubmitting ? "Please wait..." : buttonLabel}
        </button>
      </form>

      <button
        type="button"
        onClick={onNavigate}
        className="mt-4 text-sm text-indigo-600 hover:text-indigo-700"
      >
        {switchText}
      </button>
    </div>
  );
}

export default AuthForm;
