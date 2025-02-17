import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { useNavigate } from "react-router-dom";  // Importer useNavigate
import "./Homepage.css";

const Homepage = () => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate(); // Lag en instans av useNavigate

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Funksjon for å navigere til Create eller Login
  const handleCreateListing = () => {
    if (user) {
      navigate("/create");  // Naviger til /create hvis bruker er logget inn
    } else {
      navigate("/login");  // Naviger til /login hvis bruker ikke er logget inn
    }
  };

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Finn, Lån & Del!</h1>
          <p>Lån klær, verktøy & sportsutstyr fra folk i nærheten.</p>
          {user ? (
            <button onClick={handleCreateListing} className="cta-btn">
              + Lag en listing
            </button>
          ) : (
            <a href="/login" className="cta-btn">Bli med nå!</a>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="categories">
        <h2>Utforsk kategorier</h2>
        <div className="category-list">
          <div className="category">👕 Klær</div>
          <div className="category">🔧 Verktøy</div>
          <div className="category">🎿 Sport</div>
          <div className="category">📱 Elektronikk</div>
          <div className="category">🛋️ Møbler</div>
        </div>
      </section>

      {/* Recent Listings */}
      <section className="recent-listings">
        <h2>Nylige utleier</h2>
        <div className="listings-grid">
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Vinterjakke" />
            <p>Vinterjakke - 100 kr,-/dag</p>
          </div>
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Drill" />
            <p>Drill - 80 kr,-/dag</p>
          </div>
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Snowboard" />
            <p>Snowboard - 150 kr,-/dag</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;
