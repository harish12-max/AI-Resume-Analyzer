import { useState } from "react";
import useAuth from "../hooks/useAuth";

function Navbar() {
  const { user, logout, changePassword, sendPasswordResetToCurrentUser, deleteCurrentAccount } =
    useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    try {
      setIsLoggingOut(true);
      await logout();
    } finally {
      setIsLoggingOut(false);
      setIsOpen(false);
    }
  }

  async function handleChangePassword() {
    const currentPassword = window.prompt("Enter your current password:");
    if (!currentPassword) {
      return;
    }
    const newPassword = window.prompt("Enter your new password (min 6 chars):");
    if (!newPassword || newPassword.length < 6) {
      setFeedback("New password must be at least 6 characters.");
      return;
    }

    try {
      await changePassword(currentPassword, newPassword);
      setFeedback("Password changed successfully.");
      setIsOpen(false);
    } catch (error) {
      setFeedback("Unable to change password. Please verify your current password.");
    }
  }

  async function handleAccountSettings() {
    try {
      await sendPasswordResetToCurrentUser();
      setFeedback("Password reset email sent to your account email.");
      setIsOpen(false);
    } catch (error) {
      setFeedback("Unable to open account settings right now.");
    }
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm("Delete your account permanently?");
    if (!confirmed) {
      return;
    }

    const currentPassword = window.prompt("Enter current password to confirm:");
    if (!currentPassword) {
      return;
    }

    try {
      await deleteCurrentAccount(currentPassword);
      setFeedback("Account deleted.");
      setIsOpen(false);
    } catch (error) {
      setFeedback("Unable to delete account. Please verify your password.");
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
          AI Resume Analyzer
        </h1>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700"
            aria-label="Open profile menu"
          >
            {user?.email?.slice(0, 1).toUpperCase() || "U"}
          </button>

          {isOpen ? (
            <div className="absolute right-0 z-10 mt-2 w-56 rounded-md border border-slate-200 bg-white py-2 shadow-md">
              <p className="truncate px-4 pb-2 text-xs text-slate-500">
                {user?.email}
              </p>
              <button
                type="button"
                onClick={handleAccountSettings}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
              >
                Account settings
              </button>
              <button
                type="button"
                onClick={handleChangePassword}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
              >
                Change password
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
              >
                Delete account
              </button>
            </div>
          ) : null}
        </div>
      </div>
      {feedback ? (
        <div className="mx-auto max-w-6xl px-4 pb-2 text-xs text-slate-600">{feedback}</div>
      ) : null}
    </header>
  );
}

export default Navbar;
