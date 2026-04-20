function ResumeForm({
  title,
  content,
  onTitleChange,
  onContentChange,
  onSubmit,
  submitLabel,
  isSubmitting,
  error,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="e.g. Frontend Developer Resume"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          required
        />
      </div>

      <div>
        <label
          htmlFor="content"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(event) => onContentChange(event.target.value)}
          placeholder="Paste your resume content here..."
          className="min-h-72 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          required
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
      >
        {isSubmitting ? "Please wait..." : submitLabel}
      </button>
    </form>
  );
}

export default ResumeForm;
