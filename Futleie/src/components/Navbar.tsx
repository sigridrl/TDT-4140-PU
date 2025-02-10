import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login"); // Send brukeren tilbake til login-siden
  };

  return (
    <nav>
      <h2>Utleieplattform</h2>
      <button onClick={handleLogout}>Logg ut</button>
    </nav>
  );
};

export default Navbar;
