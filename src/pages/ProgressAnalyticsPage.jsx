import AppLayout from "../components/AppLayout";
import { useEffect, useMemo, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getAnalysesByUser } from "../services/analysisService";
import { getResumes } from "../services/resumeService";

function MetricCard({ label, value }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
    </article>
  );
}

function ProgressBar({ label, value }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function ProgressAnalyticsPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadAnalytics() {
      if (!user?.email || !user?.uid) {
        return;
      }

      try {
        setIsLoading(true);
        const [resumeList, analysisList] = await Promise.all([
          getResumes(user.email),
          getAnalysesByUser(user.uid),
        ]);
        if (isMounted) {
          setResumes(resumeList);
          setAnalyses(analysisList);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAnalytics();
    return () => {
      isMounted = false;
    };
  }, [user?.email, user?.uid]);

  const scoreTrend = useMemo(() => analyses.map((item) => item.score), [analyses]);
  const avgScore = useMemo(() => {
    if (!scoreTrend.length) {
      return 0;
    }
    return Math.round(scoreTrend.reduce((sum, item) => sum + item, 0) / scoreTrend.length);
  }, [scoreTrend]);
  const improvement = useMemo(() => {
    if (scoreTrend.length < 2) {
      return 0;
    }
    return scoreTrend[scoreTrend.length - 1] - scoreTrend[0];
  }, [scoreTrend]);
  const skillGrowth = useMemo(() => {
    const allMissing = analyses.flatMap((item) => item.missingSkills);
    const uniqueMissing = new Set(allMissing);
    const baseline = 6;
    const currentCovered = Math.max(0, baseline - uniqueMissing.size);
    return Math.round((currentCovered / baseline) * 100);
  }, [analyses]);
  const weaknessReduction = useMemo(() => {
    if (analyses.length < 2) {
      return 0;
    }
    const firstWeak = analyses[0].weaknesses.length;
    const lastWeak = analyses[analyses.length - 1].weaknesses.length;
    if (!firstWeak) {
      return 100;
    }
    return Math.max(0, Math.round(((firstWeak - lastWeak) / firstWeak) * 100));
  }, [analyses]);
  const jobMatch = Math.min(100, Math.round(avgScore * 0.9 + skillGrowth * 0.1));
  const learningProgress = Math.min(100, Math.round((analyses.length / Math.max(resumes.length, 1)) * 100));

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Progress Analytics</h2>
          <p className="mt-2 text-sm text-slate-600">
            Track your resume quality, skill growth, and analysis progress over time.
          </p>
        </section>

        {isLoading ? (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-sm text-slate-600">
            Loading analytics...
          </section>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-3">
              <MetricCard label="Average Score" value={`${avgScore}/100`} />
              <MetricCard
                label="Score Trend"
                value={improvement >= 0 ? `+${improvement}` : `${improvement}`}
              />
              <MetricCard label="Total Analyses" value={analyses.length} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Score Trend Graph</h3>
              {scoreTrend.length ? (
                <div className="mt-4 flex items-end gap-2">
                  {scoreTrend.map((score, index) => (
                    <div key={`${score}-${index}`} className="flex-1">
                      <div
                        className="rounded-t bg-indigo-500"
                        style={{ height: `${Math.max(8, score)}px` }}
                      />
                      <p className="mt-1 text-center text-xs text-slate-500">#{index + 1}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No analysis trend yet.</p>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Growth Indicators</h3>
              <div className="mt-4 space-y-4">
                <ProgressBar label="Skill Growth Tracker" value={skillGrowth} />
                <ProgressBar label="Weakness Reduction" value={weaknessReduction} />
                <ProgressBar label="Job Match Improvement" value={jobMatch} />
                <ProgressBar label="Learning Progress" value={learningProgress} />
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Analysis History</h3>
              {analyses.length ? (
                <ul className="mt-4 divide-y divide-slate-200">
                  {analyses
                    .slice()
                    .reverse()
                    .slice(0, 8)
                    .map((analysis) => {
                      const resumeTitle = resumes.find((r) => r.resumeId === analysis.resumeId)?.title || "General";
                      return (
                      <li key={analysis.analysisId} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {resumeTitle}
                          </p>
                          <p className="text-xs text-slate-500">
                            Weaknesses: {analysis.weaknesses.length} | Missing skills:{" "}
                            {analysis.missingSkills.length}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-indigo-700">{analysis.score}/100</p>
                      </li>
                    )})}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No analysis history available yet.</p>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default ProgressAnalyticsPage;
