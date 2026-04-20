import { analyzeWithGemini } from "./aiService";

const SKILL_LIST = ["javascript", "react", "node", "sql", "html", "css"];

// --------------- localStorage helpers ---------------

function getStorageKey(userId) {
  return `analyses:${(userId || "").trim()}`;
}

function readStoredAnalyses(userId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredAnalyses(userId, analyses) {
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(analyses));
}

// --------------- rule-based analysis ---------------

function normalizeText(text) {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function detectSections(normalizedText) {
  return {
    skills: normalizedText.includes("skills"),
    projects: normalizedText.includes("projects"),
    experience: normalizedText.includes("experience"),
  };
}

function matchSkills(normalizedText) {
  return SKILL_LIST.filter((skill) => {
    const regex = new RegExp(`\\b${skill}\\b`, "i");
    return regex.test(normalizedText);
  });
}

export function analyzeResumeText(resumeText) {
  const normalizedText = normalizeText(resumeText || "");
  const sections = detectSections(normalizedText);
  const matchedSkills = matchSkills(normalizedText);
  const missingSkills = SKILL_LIST.filter((skill) => !matchedSkills.includes(skill));

  let score = matchedSkills.length * 5;
  if (sections.projects) {
    score += 10;
  }
  if (sections.experience) {
    score += 15;
  }
  score = Math.min(score, 100);

  const strengths = [];
  if (matchedSkills.length > 0) {
    strengths.push(`Matched skills: ${matchedSkills.join(", ")}`);
  }
  if (sections.projects) {
    strengths.push("Projects section detected.");
  }
  if (sections.experience) {
    strengths.push("Experience section detected.");
  }

  const weaknesses = [];
  if (!sections.skills) {
    weaknesses.push("Skills section not clearly identified.");
  }
  if (!sections.projects) {
    weaknesses.push("Projects section is missing.");
  }
  if (!sections.experience) {
    weaknesses.push("Experience section is missing.");
  }
  if (matchedSkills.length === 0) {
    weaknesses.push("No target skills matched from the required list.");
  }

  const suggestions = [];
  if (!sections.skills) {
    suggestions.push("Add a dedicated Skills section.");
  }
  if (!sections.projects) {
    suggestions.push("Include a Projects section with measurable outcomes.");
  }
  if (!sections.experience) {
    suggestions.push("Add an Experience section with role impact.");
  }
  if (missingSkills.length > 0) {
    suggestions.push(`Add evidence for missing skills: ${missingSkills.join(", ")}.`);
  }
  if (suggestions.length === 0) {
    suggestions.push("Resume structure looks solid. Keep refining bullet clarity.");
  }

  return {
    score,
    strengths,
    weaknesses,
    missingSkills,
    suggestions,
  };
}

// --------------- Gemini analysis ---------------

function sanitizeAnalysisResult(result) {
  return {
    score:
      typeof result?.score === "number" && Number.isFinite(result.score)
        ? Math.max(0, Math.min(100, Math.round(result.score)))
        : 0,
    strengths: Array.isArray(result?.strengths)
      ? result.strengths.filter((item) => typeof item === "string")
      : [],
    weaknesses: Array.isArray(result?.weaknesses)
      ? result.weaknesses.filter((item) => typeof item === "string")
      : [],
    missingSkills: Array.isArray(result?.missingSkills)
      ? result.missingSkills.filter((item) => typeof item === "string")
      : [],
    suggestions: Array.isArray(result?.suggestions)
      ? result.suggestions.filter((item) => typeof item === "string")
      : [],
  };
}

export async function analyzeResumeWithGemini({
  jobRole = "",
  resumeText = "",
}) {
  const ruleBasedResult = analyzeResumeText(resumeText);

  try {
    const parsed = await analyzeWithGemini({ jobRole, resumeText });
    const normalized = sanitizeAnalysisResult(parsed);

    return {
      source: "gemini",
      score: normalized.score || ruleBasedResult.score,
      strengths: normalized.strengths.length ? normalized.strengths : ruleBasedResult.strengths,
      weaknesses: normalized.weaknesses.length
        ? normalized.weaknesses
        : ruleBasedResult.weaknesses,
      missingSkills: normalized.missingSkills.length
        ? normalized.missingSkills
        : ruleBasedResult.missingSkills,
      suggestions: normalized.suggestions.length
        ? normalized.suggestions
        : ruleBasedResult.suggestions,
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error.message);
    return { ...ruleBasedResult, source: "rule-based" };
  }
}

// --------------- CRUD (localStorage) ---------------

export async function createAnalysis(userId, resumeId, analysisResult) {
  const analysisId = `analysis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();

  const entry = {
    analysisId,
    userId,
    resumeId: resumeId || "",
    score: analysisResult.score,
    strengths: analysisResult.strengths,
    weaknesses: analysisResult.weaknesses,
    missingSkills: analysisResult.missingSkills,
    suggestions: analysisResult.suggestions,
    createdAt: now,
  };

  const analyses = readStoredAnalyses(userId);
  analyses.push(entry);
  writeStoredAnalyses(userId, analyses);

  return analysisId;
}

export async function getLatestAnalysisByUser(userId) {
  const analyses = readStoredAnalyses(userId);
  if (!analyses.length) return null;

  // sort descending by createdAt and return the newest
  const sorted = [...analyses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return sorted[0];
}

export async function getLatestAnalysisMapForResumes(userId, resumeIds) {
  if (!resumeIds.length) return {};

  const analyses = readStoredAnalyses(userId);
  // sort descending so the first match per resumeId is the latest
  const sorted = [...analyses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const latestMap = {};
  sorted.forEach((analysis) => {
    if (!resumeIds.includes(analysis.resumeId)) return;
    if (!latestMap[analysis.resumeId]) {
      latestMap[analysis.resumeId] = analysis;
    }
  });

  return latestMap;
}

export async function getAnalysesByUser(userId) {
  const analyses = readStoredAnalyses(userId);
  // return in ascending order (oldest first) for trend graphs
  return [...analyses].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}
