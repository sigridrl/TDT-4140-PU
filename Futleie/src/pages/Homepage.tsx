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
          <h1>Find, Rent, & Share</h1>
          <p>Borrow clothes, tools, & sports gear from locals.</p>
          {user ? (
            <button onClick={handleCreateListing} className="cta-btn">
              + Create a Listing
            </button>
          ) : (
            <a href="/login" className="cta-btn">Join Now</a>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="categories">
        <h2>Explore Categories</h2>
        <div className="category-list">
          <div className="category">👕 Clothing</div>
          <div className="category">🔧 Tools</div>
          <div className="category">🎿 Sports</div>
          <div className="category">📱 Electronics</div>
          <div className="category">🛋️ Furniture</div>
        </div>
      </section>

      {/* Recent Listings */}
      <section className="recent-listings">
        <h2>Latest Rentals</h2>
        <div className="listings-grid">
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Winter Jacket" />
            <p>Winter Jacket - $10/day</p>
          </div>
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Drill Machine" />
            <p>Drill Machine - $8/day</p>
          </div>
          <div className="listing-card">
            <img src="/placeholder.jpg" alt="Snowboard" />
            <p>Snowboard - $15/day</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;
