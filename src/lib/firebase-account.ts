/** Sign-in and the account database. Only ever loaded with import(), because most visitors never sign in. */
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore/lite";
import { app } from "./firebase";

export {
  createUserWithEmailAndPassword, getIdToken, GoogleAuthProvider, onIdTokenChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from "firebase/auth";
export { doc, runTransaction } from "firebase/firestore/lite";

export const auth = getAuth(app);
export const db = getFirestore(app);

// Local testing only: NEXT_PUBLIC_ACCOUNT_TEST=1 points both at stand-ins on this computer
if (process.env.NEXT_PUBLIC_ACCOUNT_TEST) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
