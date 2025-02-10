import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./services/firebase";
import Login from "./pages/Login";
import Home from "./pages/Home";
import AddRental from "./pages/AddRental";

const App = () => {
  const [user] = useAuthState(auth); // Sjekker om brukeren er logget inn

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/" element={user ? <Home /> : <Navigate to="/login" />} />
        <Route path="/add-rental" element={user ? <AddRental /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;
