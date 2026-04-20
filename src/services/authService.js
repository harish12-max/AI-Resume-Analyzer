import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from "firebase/auth";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, ensureAuthPersistence } from "./firebase";

export async function signup(name, email, password) {
  await ensureAuthPersistence();
  const credentials = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "users", credentials.user.uid), {
    userId: credentials.user.uid,
    name: name.trim(),
    email: email.trim(),
    createdAt: serverTimestamp(),
  });
  return credentials.user;
}

export async function login(email, password) {
  await ensureAuthPersistence();
  const credentials = await signInWithEmailAndPassword(auth, email, password);
  return credentials.user;
}

export async function logout() {
  await signOut(auth);
}

export function getCurrentUser() {
  return auth.currentUser;
}

export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error("You must be logged in to change password.");
  }

  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function sendPasswordResetToCurrentUser() {
  const user = auth.currentUser;
  if (!user?.email) {
    throw new Error("No email found for current account.");
  }
  await sendPasswordResetEmail(auth, user.email);
}

export async function deleteCurrentAccount(currentPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error("You must be logged in to delete account.");
  }

  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await deleteDoc(doc(db, "users", user.uid));
  await deleteUser(user);
}
