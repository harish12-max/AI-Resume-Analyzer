import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, ensureAuthPersistence } from "../services/firebase";
import * as authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        await ensureAuthPersistence();
      } catch (error) {
        console.error("Failed to initialize auth persistence:", error);
      }
    }

    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!isMounted) {
        return;
      }
      setUser(nextUser);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      signup: authService.signup,
      login: authService.login,
      logout: authService.logout,
      getCurrentUser: authService.getCurrentUser,
      changePassword: authService.changePassword,
      sendPasswordResetToCurrentUser: authService.sendPasswordResetToCurrentUser,
      deleteCurrentAccount: authService.deleteCurrentAccount,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
