function getStorageKey(userEmail) {
  return `resumes:${(userEmail || "").toLowerCase().trim()}`;
}

function parseStoredResumes(rawValue) {
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toResumeModel(storedResume) {
  return {
    resumeId: storedResume.resumeId,
    userId: storedResume.userId || "",
    title: storedResume.title || "",
    content: storedResume.content || "",
    createdAt: storedResume.createdAt ? new Date(storedResume.createdAt) : null,
    updatedAt: storedResume.updatedAt ? new Date(storedResume.updatedAt) : null,
  };
}

function readUserResumes(userEmail) {
  const key = getStorageKey(userEmail);
  const rawValue = window.localStorage.getItem(key);
  return parseStoredResumes(rawValue);
}

function writeUserResumes(userEmail, resumes) {
  const key = getStorageKey(userEmail);
  window.localStorage.setItem(key, JSON.stringify(resumes));
}

export async function createResume(userEmail, data) {
  const now = new Date().toISOString();
  const resumeId = `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const resumes = readUserResumes(userEmail);

  resumes.unshift({
    resumeId,
    userId: userEmail,
    title: data.title,
    content: data.content,
    createdAt: now,
    updatedAt: now,
  });

  writeUserResumes(userEmail, resumes);
  return resumeId;
}

export async function getResumes(userEmail) {
  const resumes = readUserResumes(userEmail).map(toResumeModel);
  return resumes.sort((a, b) => {
    const aTime = a.updatedAt?.getTime?.() || 0;
    const bTime = b.updatedAt?.getTime?.() || 0;
    return bTime - aTime;
  });
}

export async function updateResume(userEmail, resumeId, data) {
  const resumes = readUserResumes(userEmail);
  const resumeIndex = resumes.findIndex((resume) => resume.resumeId === resumeId);

  if (resumeIndex === -1) {
    throw new Error("Resume not found.");
  }

  resumes[resumeIndex] = {
    ...resumes[resumeIndex],
    title: data.title,
    content: data.content,
    updatedAt: new Date().toISOString(),
  };

  writeUserResumes(userEmail, resumes);
}

export async function deleteResume(userEmail, resumeId) {
  const resumes = readUserResumes(userEmail);
  const filtered = resumes.filter((resume) => resume.resumeId !== resumeId);
  writeUserResumes(userEmail, filtered);
}

export async function getResumeById(userEmail, resumeId) {
  const resumes = readUserResumes(userEmail);
  const found = resumes.find((resume) => resume.resumeId === resumeId);
  return found ? toResumeModel(found) : null;
}
