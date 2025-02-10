import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate(); // For å navigere etter login

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate("/"); // Send brukeren til hovedsiden etter innlogging
    } catch (error) {
      console.error("Google innlogging feilet", error);
    }
  };

  return (
    <div>
      <h2>Logg inn</h2>
      <button onClick={handleGoogleLogin}>Logg inn med Google</button>
    </div>
  );
};

export default Login;
