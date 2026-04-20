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
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, ensureAuthPersistence } from "./firebase";

export async function signup(name, email, password) {
  await ensureAuthPersistence();
  const credentials = await createUserWithEmailAndPassword(auth, email, password);
  
  const userData = {
    userId: credentials.user.uid,
    name: name.trim(),
    email: email.trim(),
    createdAt: serverTimestamp(),
  };
  
  await setDoc(doc(db, "users", credentials.user.uid), userData);
  
  // Also store in local storage
  localStorage.setItem("userData", JSON.stringify({
    ...userData,
    createdAt: new Date().toISOString() // Convert timestamp for local storage
  }));
  
  return credentials.user;
}

export async function login(email, password) {
  await ensureAuthPersistence();
  const credentials = await signInWithEmailAndPassword(auth, email, password);
  
  // Fetch user data from firestore and store in local storage
  const docRef = doc(db, "users", credentials.user.uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    if (data.createdAt?.toDate) {
      data.createdAt = data.createdAt.toDate().toISOString();
    }
    localStorage.setItem("userData", JSON.stringify(data));
  }
  
  return credentials.user;
}

export async function logout() {
  await signOut(auth);
  localStorage.removeItem("userData");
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
  localStorage.removeItem("userData");
}
