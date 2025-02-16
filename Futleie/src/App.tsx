import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./services/firebase";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import AddRental from "./pages/AddRental";
import FirstLogin from "./pages/FirstLogin";

// Initialiser Firestore
const db = getFirestore();

const App = () => {
  const [user] = useAuthState(auth); // Sjekker om brukeren er logget inn
  const [isPhoneNumberRegistered, setIsPhoneNumberRegistered] = useState<boolean | null>(null);

  useEffect(() => {
    if (user) {
      // Hent brukerdata fra Firestore for å sjekke om telefonnummeret er registrert
      const fetchUserData = async () => {
        const userRef = doc(db, "users", user.uid); // Referanse til dokumentet for den spesifikke brukeren
        try {
          const userSnapshot = await getDoc(userRef);
          if (userSnapshot.exists()) {
            const userData = userSnapshot.data();
            setIsPhoneNumberRegistered(!!userData.phoneNumber); // Sjekk om telefonnummer er registrert
          } else {
            setIsPhoneNumberRegistered(false); // Hvis brukeren ikke finnes i Firestore
          }
        } catch (error) {
          console.error("Feil ved henting fra Firestore:", error);
        }
      };

      fetchUserData();
    }
  }, [user]);

  if (isPhoneNumberRegistered === null) {
    return <div>Loading...</div>; // Laster dataene
  }

  return (
    <div className="app-container">
      <Navbar /> {/* ✅ Navbar stays visible on all pages */}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/"
          element={
            user ? (isPhoneNumberRegistered ? <Homepage /> : <Navigate to="/firstlogin" />) : <Navigate to="/login" />
          }
        />
        <Route
          path="/create"
          element={user ? (isPhoneNumberRegistered ? <AddRental /> : <Navigate to="/firstlogin" />) : <Navigate to="/" />}
        />
        <Route path="/firstlogin" element={user ? <FirstLogin /> : <Navigate to="/login" />} />
      </Routes>
    </div>
  );
};

export default App;
