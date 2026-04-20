import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import useAuth from "../hooks/useAuth";
import {
  getLatestAnalysisByUser,
  getLatestAnalysisMapForResumes,
} from "../services/analysisService";
import { getResumes } from "../services/resumeService";
import { formatTimestamp } from "../utils/date";

function DashboardPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [analysisByResumeId, setAnalysisByResumeId] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadResumes() {
      if (!user?.email || !user?.uid) {
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const resumeList = await getResumes(user.email);
        const [latestResult, analysisMapResult] = await Promise.allSettled([
          getLatestAnalysisByUser(user.uid),
          getLatestAnalysisMapForResumes(
            user.uid,
            resumeList.map((item) => item.resumeId)
          ),
        ]);
        if (isMounted) {
          setResumes(resumeList);
          setLatestAnalysis(latestResult.status === "fulfilled" ? latestResult.value : null);
          setAnalysisByResumeId(
            analysisMapResult.status === "fulfilled" ? analysisMapResult.value : {}
          );
        }
      } catch (loadError) {
        if (isMounted) {
          setError("Unable to load resumes right now.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadResumes();

    return () => {
      isMounted = false;
    };
  }, [user?.email, user?.uid]);

  const latestUpdatedAt = useMemo(
    () => (resumes.length > 0 ? formatTimestamp(resumes[0].updatedAt) : "Not available"),
    [resumes]
  );
  const latestWeaknesses = useMemo(
    () => (latestAnalysis?.weaknesses || []).slice(0, 3),
    [latestAnalysis]
  );
  const latestSuggestions = useMemo(
    () => (latestAnalysis?.suggestions || []).slice(0, 3),
    [latestAnalysis]
  );
  const latestStrengthSkills = useMemo(() => {
    const strengths = latestAnalysis?.strengths || [];
    return strengths
      .flatMap((item) =>
        item
          .replace("Matched skills:", "")
          .split(",")
          .map((value) => value.trim())
      )
      .filter(Boolean)
      .slice(0, 6);
  }, [latestAnalysis]);
  const latestMissingSkills = useMemo(
    () => (latestAnalysis?.missingSkills || []).slice(0, 6),
    [latestAnalysis]
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/resumes/new"
                className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                Create Resume
              </Link>
              <Link
                to="/ai-analyze"
                className="inline-flex items-center rounded-md border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
              >
                Analyze Resume
              </Link>
              <Link
                to="/progress-analytics"
                className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                View Progress
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total resumes</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{resumes.length}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Latest resume score</p>
            <p className="mt-2 text-base font-medium text-slate-900">
              {typeof latestAnalysis?.score === "number"
                ? `${latestAnalysis.score}/100`
                : "Not available"}
            </p>
            <p className="mt-1 text-xs text-slate-500">Latest updated: {latestUpdatedAt}</p>
          </article>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">AI Feedback Snapshot</h3>
            <div className="mt-3">
              <p className="text-sm font-medium text-slate-700">Top weaknesses</p>
              {latestWeaknesses.length ? (
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {latestWeaknesses.map((item) => (
                    <li key={`weak-${item}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-slate-500">No analysis yet.</p>
              )}
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-slate-700">Top suggestions</p>
              {latestSuggestions.length ? (
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {latestSuggestions.map((item) => (
                    <li key={`suggest-${item}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-slate-500">No suggestions available.</p>
              )}
            </div>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Skill Snapshot</h3>
            <div className="mt-3">
              <p className="text-sm font-medium text-slate-700">Strong skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {latestStrengthSkills.length ? (
                  latestStrengthSkills.map((skill) => (
                    <span
                      key={`strong-${skill}`}
                      className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No strong skills detected yet.</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-slate-700">Missing skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {latestMissingSkills.length ? (
                  latestMissingSkills.map((skill) => (
                    <span
                      key={`miss-${skill}`}
                      className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No missing skills in latest analysis.</p>
                )}
              </div>
            </div>
          </article>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Recent Resumes</h3>
          {isLoading ? <p className="mt-3 text-sm text-slate-600">Loading resumes...</p> : null}
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          {!isLoading && !error && resumes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              No resumes yet. Create your first resume to get started.
            </p>
          ) : null}

          {!isLoading && !error && resumes.length > 0 ? (
            <ul className="mt-4 divide-y divide-slate-200">
              {resumes.map((resume) => (
                <li key={resume.resumeId} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-slate-900">{resume.title}</p>
                    <p className="text-xs text-slate-500">
                      Last updated: {formatTimestamp(resume.updatedAt)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Score:{" "}
                      {typeof analysisByResumeId[resume.resumeId]?.score === "number"
                        ? `${analysisByResumeId[resume.resumeId].score}/100`
                        : "Not analyzed"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/resumes/${resume.resumeId}`}
                      className="text-sm font-medium text-slate-600 hover:text-slate-800"
                    >
                      View
                    </Link>
                    <Link
                      to={`/resumes/${resume.resumeId}/edit`}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>
    </AppLayout>
  );
}

export default DashboardPage;
