import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";
import { User } from "../types/user";
import { useNavigate } from "react-router-dom";

// firebase config ting - hentes fra .env filen i root ved hjelp av import.meta.env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
  measurementId: import.meta.env.VITE_MEASUREMENT_ID,
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

// Hent bruker fra Firestore
const getUserFromFirestore = async (uid: string): Promise<User | null> => {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  return userSnap.exists() ? (userSnap.data() as User) : null;
};

// Lagre bruker i Firestore
const saveUserToFirestore = async (user: User) => {
  const userRef = doc(db, "users", user.uid);
  await setDoc(userRef, user, { merge: true });
};

// Logg inn med Google og sjekk brukerdata
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const navigate = useNavigate();

    const existingUser = await getUserFromFirestore(user.uid);

    if (existingUser) {
      if (!existingUser.phoneNumber) {
        navigate("/firstlogin");
      } else {
        navigate("/create");
      }
    } else {
      const newUser: User = {
        uid: user.uid,
        userName: "",
        firstName: "",
        lastName: "",
        streetName: "",
        streetNumber: "",
        postNumber: "",
        postLocation: "",
        phoneNumber: "",
        createdAt: new Date(),
        bio: "",
        isAdmin: false,
        recentSearches: [],
        notifications: [],
      }

      await saveUserToFirestore(newUser);
      navigate("/complete-profile");
    }
  } catch (error) {
    console.error("Feil ved innlogging:", error);
  }
};

// Logg ut
export const logOut = async () => {
  await signOut(auth);
  console.log("Bruker logget ut");
};

export { auth, provider, db };
