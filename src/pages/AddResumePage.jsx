import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ResumeForm from "../components/ResumeForm";
import useAuth from "../hooks/useAuth";
import { createResume } from "../services/resumeService";

function AddResumePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const normalizedTitle = title.trim();
    const normalizedContent = content.trim();

    if (!normalizedTitle || !normalizedContent) {
      setError("Title and content are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      await createResume(user.email, {
        title: normalizedTitle,
        content: normalizedContent,
      });
      navigate("/dashboard");
    } catch (createError) {
      setError("Unable to save resume. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AppLayout>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Add Resume</h2>
        <p className="mt-1 text-sm text-slate-600">Create a new resume draft.</p>
        <div className="mt-5">
          <ResumeForm
            title={title}
            content={content}
            onTitleChange={setTitle}
            onContentChange={setContent}
            onSubmit={handleSubmit}
            submitLabel="Save Resume"
            isSubmitting={isSubmitting}
            error={error}
          />
        </div>
      </section>
    </AppLayout>
  );
}

export default AddResumePage;
