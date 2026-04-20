import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import useAuth from "../hooks/useAuth";
import { getResumeById } from "../services/resumeService";
import { formatTimestamp } from "../utils/date";

function ResumeViewPage() {
  const { user } = useAuth();
  const { resumeId } = useParams();
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadResume() {
      if (!user?.email || !resumeId) {
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const foundResume = await getResumeById(user.email, resumeId);
        if (!isMounted) {
          return;
        }

        if (!foundResume) {
          setError("Resume not found.");
          return;
        }
        setResume(foundResume);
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

  return (
    <AppLayout>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-slate-900">View Resume</h2>
          {resume ? (
            <Link
              to={`/resumes/${resume.resumeId}/edit`}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Edit Resume
            </Link>
          ) : null}
        </div>

        {isLoading ? <p className="mt-4 text-sm text-slate-600">Loading resume...</p> : null}
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {resume && !error ? (
          <article className="mt-5 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Title</p>
              <p className="text-lg font-medium text-slate-900">{resume.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Last Updated</p>
              <p className="text-sm text-slate-700">{formatTimestamp(resume.updatedAt)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Content</p>
              <pre className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-slate-700">
                {resume.content}
              </pre>
            </div>
          </article>
        ) : null}
      </section>
    </AppLayout>
  );
}

export default ResumeViewPage;
