const AUTH_ERROR_MESSAGES = {
  "auth/email-already-in-use": "This email is already registered.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/user-not-found": "No account found for this email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/weak-password": "Password should be at least 6 characters.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a few minutes and try again.",
};

export function getAuthErrorMessage(error) {
  if (!error?.code) {
    return "Something went wrong. Please try again.";
  }

  return AUTH_ERROR_MESSAGES[error.code] || "Authentication failed. Please try again.";
}
