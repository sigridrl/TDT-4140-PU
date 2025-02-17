import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./services/firebase";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import AddRental from "./pages/AddRental";
import ProfilePage from "./pages/Profile";
import SettingsPage from "./pages/Settings/SettingsPage";
import RentalPage from "./pages/RentalPage";
import EditRental from "./pages/EditRental"; 
import SearchPage from "./pages/SearchPage"; 

const App = () => {
  const [user] = useAuthState(auth); // Sjekker om brukeren er logget inn

  return (
    <div className="app-container">
      <Navbar /> {/* ✅ Navbar stays visible on all pages */}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/"
          element={user ? <Homepage /> : <Navigate to="/login" />}
        />
        <Route
          path="/create" element={user ? <AddRental /> : <Navigate to="/" />}/>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/listing/:id" element={<RentalPage />} /> 
        <Route path="/search" element={<SearchPage />} /> 
        <Route path="/edit/:id" element={<EditRental />} /> 
      </Routes>
    </div>
    
  );
};

export default App;
