import { useEffect, useMemo, useState } from "react";
import AppLayout from "../components/AppLayout";
import useAuth from "../hooks/useAuth";
import {
  analyzeResumeWithGemini,
  createAnalysis,
} from "../services/analysisService";
import { getResumes } from "../services/resumeService";

function AIAnalyzePage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);

  const [resumeId, setResumeId] = useState("");
  const [jobRole, setJobRole] = useState("");

  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadResumes() {
      if (!user?.email) {
        return;
      }
      try {
        const list = await getResumes(user.email);
        if (isMounted) {
          setResumes(list);
        }
      } catch (loadError) {
        if (isMounted) {
          setResumes([]);
        }
      }
    }

    loadResumes();
    return () => {
      isMounted = false;
    };
  }, [user?.email]);

  const selectedResume = useMemo(
    () => resumes.find((r) => r.resumeId === resumeId) || null,
    [resumes, resumeId]
  );

  async function handleAnalyze(event) {
    event.preventDefault();

    if (!selectedResume) {
      setError("Please select a resume to analyze.");
      setAnalysis(null);
      return;
    }

    const resumeText = selectedResume.content.trim();
    if (!resumeText) {
      setError("Selected resume has no content.");
      setAnalysis(null);
      return;
    }

    try {
      setError("");
      setIsAnalyzing(true);
      const result = await analyzeResumeWithGemini({
        jobRole: jobRole.trim(),
        resumeText,
      });

      setAnalysis(result);
      await createAnalysis(user.uid, resumeId, result);

      if (result.source === "rule-based") {
        setError("Gemini API failed. Showing rule-based fallback result.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* FORM */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">AI Analyze</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a resume and specify the job role to get AI-powered feedback.
          </p>

          <form onSubmit={handleAnalyze} className="mt-5 space-y-4" noValidate>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Select Resume *
              </label>
              <select
                value={resumeId}
                onChange={(e) => { setResumeId(e.target.value); setError(""); }}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                required
              >
                <option value="">-- Select a resume --</option>
                {resumes.map((resume) => (
                  <option key={resume.resumeId} value={resume.resumeId}>
                    {resume.title}
                  </option>
                ))}
              </select>
              {resumes.length === 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  No resumes found. Create one from the Dashboard first.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Target Job Role *
              </label>
              <input
                value={jobRole}
                onChange={(e) => { setJobRole(e.target.value); setError(""); }}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder="e.g. Frontend Developer, Data Analyst, DevOps Engineer"
                required
              />
            </div>

            {selectedResume && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Resume Preview — {selectedResume.title}
                </p>
                <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap text-sm text-slate-700">
                  {selectedResume.content}
                </pre>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            {isAnalyzing ? <p className="text-sm text-indigo-600">AI is Analysing...</p> : null}

            <button
              type="submit"
              disabled={isAnalyzing}
              className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? "Analyzing..." : "Analyze"}
            </button>
          </form>
        </section>

        {/* RESULT */}
        {analysis && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                Analysis Result {selectedResume ? `— ${selectedResume.title}` : ""}
              </h3>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  analysis.source === "gemini"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {analysis.source === "gemini" ? "✨ Gemini AI" : "⚙️ Rule-based"}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm text-slate-500">Score</p>
                <p className="text-2xl font-semibold text-slate-900">
                  {analysis.score}/100
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">Strengths</p>
                <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                  {analysis.strengths.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">
                  Weaknesses
                </p>
                <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                  {analysis.weaknesses.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">
                  Missing Skills
                </p>
                <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                  {analysis.missingSkills.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">
                  Suggestions
                </p>
                <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                  {analysis.suggestions.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default AIAnalyzePage;