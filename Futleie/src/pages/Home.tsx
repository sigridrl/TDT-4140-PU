import { useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../services/firebase";

const Home = () => {
  const navigate = useNavigate();
  const [user] = useAuthState(auth); // Sjekker om brukeren er logget inn

  const handleAddRental = () => {
    if (user) {
      navigate("/add-rental"); // Naviger til "Legg til objekt"-siden
    } else {
      alert("Du må være logget inn for å legge til et objekt.");
    }
  };

  return (
    <div>
      <h2>Velkommen til utleieplattformen</h2>
      {user ? (
        <div>
          <button onClick={handleAddRental}>Legg til nytt utleieobjekt</button>
          {/* Andre komponenter, som en liste over utleieobjekter */}
        </div>
      ) : (
        <p>Logg inn for å legge til et objekt</p>
      )}
    </div>
  );
};

export default Home;
