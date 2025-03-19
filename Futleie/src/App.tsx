import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./services/firebase";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import AddRental from "./pages/AddRental";
import FirstLogin from "./pages/FirstLogin";
import ProfilePage from "./pages/Profile/Profile";
import SettingsPage from "./pages/Settings/SettingsPage";
import RentalPage from "./pages/RentalPage";
import EditRental from "./pages/EditRental";
import SearchPage from "./pages/SearchPage";
import ChatPage from "./pages/Chat/ChatPage";
import BidPage from "./pages/Bid/BidPage";
import RentPage from "./pages/Rent/RentPage";

const db = getFirestore();

const App = () => {
  const [user] = useAuthState(auth); // Sjekker om brukeren er logget inn
  const [isPhoneNumberRegistered, setIsPhoneNumberRegistered] = useState<
    boolean | null
  >(null);

  useEffect(() => {
    if (user) {
      // Når brukeren er logget inn, hent brukerdata fra Firestore for å sjekke om telefonnummeret er registrert
      const fetchUserData = async () => {
        const userRef = doc(db, "users", user.uid); // Referanse til dokumentet for den spesifikke brukeren
        try {
          const userSnapshot = await getDoc(userRef);
          if (userSnapshot.exists()) {
            const userData = userSnapshot.data();
            setIsPhoneNumberRegistered(!!userData.phoneNumber); // Sjekk om telefonnummer er registrert
          } else {
            // Hvis brukeren ikke finnes i databasen, opprett en tom bruker
            const newUser = {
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
            };

            await setDoc(userRef, newUser); // Opprett brukeren i databasen
            setIsPhoneNumberRegistered(false); // Send brukeren til FirstLogin for å fylle ut informasjonen
          }
        } catch (error) {
          console.error("Feil ved henting fra Firestore:", error);
        }
      };

      fetchUserData();
    }
  }, [user]); // Kjør når 'user' endres (f.eks. når bruker logger inn eller ut)

  if (user && isPhoneNumberRegistered === null) {
    return <div>Loading...</div>; // Hvis vi er i prosess med å hente brukerdata
  }

  return (
    <div className="app-container">
      <Navbar /> {/* ✅ Navbar stays visible on all pages */}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/"
          element={
            user ? (
              isPhoneNumberRegistered ? (
                <Homepage />
              ) : (
                <Navigate to="/firstlogin" />
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              isPhoneNumberRegistered ? (
                <AddRental />
              ) : (
                <Navigate to="/firstlogin" />
              )
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/firstlogin"
          element={user ? <FirstLogin /> : <Navigate to="/login" />}
        />
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/chat"
          element={
            user ? <ChatPage userId={user.uid} /> : <Navigate to="/login" />
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/listing/:id" element={<RentalPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/edit/:id" element={<EditRental />} />
        <Route path="/bid/:id" element={<BidPage />} />
        <Route path="/rent/:id" element={<RentPage />} />
        <Route path="/chat/:rentalID" element={user ? <ChatPage userId={user.uid} /> : <Navigate to="/login" />} />

      </Routes>
    </div>
  );
};

export default App;
