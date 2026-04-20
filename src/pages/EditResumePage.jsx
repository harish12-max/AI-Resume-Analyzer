import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ResumeForm from "../components/ResumeForm";
import useAuth from "../hooks/useAuth";
import { deleteResume, getResumes, updateResume } from "../services/resumeService";
import { formatTimestamp } from "../utils/date";

function EditResumePage() {
  const { user } = useAuth();
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadResume() {
      if (!user?.email || !resumeId) {
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const resumes = await getResumes(user.email);
        const foundResume = resumes.find((item) => item.resumeId === resumeId);

        if (!foundResume) {
          setError("Resume not found.");
          return;
        }

        if (isMounted) {
          setTitle(foundResume.title);
          setContent(foundResume.content);
          setUpdatedAt(foundResume.updatedAt);
        }
      } catch (loadError) {
        if (isMounted) {
          setError("Unable to load resume.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadResume();
    return () => {
      isMounted = false;
    };
  }, [resumeId, user?.email]);

  const updatedLabel = useMemo(() => formatTimestamp(updatedAt), [updatedAt]);

  async function handleUpdate(event) {
    event.preventDefault();
    const normalizedTitle = title.trim();
    const normalizedContent = content.trim();

    if (!normalizedTitle || !normalizedContent) {
      setError("Title and content are required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      await updateResume(user.email, resumeId, {
        title: normalizedTitle,
        content: normalizedContent,
      });
      navigate("/dashboard");
    } catch (saveError) {
      setError("Unable to update resume. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm("Delete this resume permanently?");
    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);
      setError("");
      await deleteResume(user.email, resumeId);
      navigate("/dashboard");
    } catch (deleteError) {
      setError("Unable to delete resume. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AppLayout>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Edit Resume</h2>
        <p className="mt-1 text-sm text-slate-600">Last updated: {updatedLabel}</p>

        {isLoading ? <p className="mt-4 text-sm text-slate-600">Loading resume...</p> : null}

        {!isLoading ? (
          <div className="mt-5 space-y-4">
            <ResumeForm
              title={title}
              content={content}
              onTitleChange={setTitle}
              onContentChange={setContent}
              onSubmit={handleUpdate}
              submitLabel="Update Resume"
              isSubmitting={isSaving}
              error={error}
            />
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Delete Resume"}
            </button>
          </div>
        ) : null}
      </section>
    </AppLayout>
  );
}

export default EditResumePage;
