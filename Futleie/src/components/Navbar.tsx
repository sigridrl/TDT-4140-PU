import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { db, auth, signInWithGoogle, logOut } from "../services/firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { Bell, MessageCircle, Plus, Settings, Search } from "lucide-react"; // bare for ikoner
import "./Navbar.css";

const Navbar = () => {
  const [user, setUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return; // Hindrer søk hvis feltet er tomt
  
    const user = auth.currentUser;
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        const currentSearches = userDoc.exists() ? userDoc.data().recentSearches || [] : [];
        const updatedSearches = [searchTerm.trim().toLowerCase(), ...currentSearches.filter((s: string) => s !== searchTerm.trim().toLowerCase())];
        const limitedSearches = updatedSearches.slice(0, 3);
          await updateDoc(userRef, {
          recentSearches: limitedSearches,
        });
        
      } catch (error) {
        console.error("Feil ved lagring av søk:", error);
      }
    }
  
    navigate(`/search?query=${searchTerm}`);
    setSearchTerm(""); // Tømmer søkefeltet etter søk
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault(); // Forhindrer standard oppførsel
      handleSearch();
    }
  };

  return (
    <nav className="navbar">
      {/* Logo? viss vi skal lage en selv */}
      <Link to="/" className="logo">
        Futleie
      </Link>

      {/* Søkefelt */}
      <input
        type="text"
        placeholder="Hva ser du etter?"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={handleKeyDown}
        className="search-bar"
      />
      <button
        className="search-btn"
        onClick={handleSearch}
        disabled={!searchTerm.trim()}
      >
        <Search size={24} />
      </button>

      {user ? (
        <div className="nav-actions">
          <Link to="/create" className="create-btn">
            <Plus size={16} /> Lei ut
          </Link>
          <Link to= "/chat"className="icon-btn">
            <MessageCircle size={24} />
          </Link>
          <Link to="/settings" className="icon-btn">
            <Settings size={24} />
          </Link>
          <button className="icon-btn">
            <Bell size={24} />
          </button>
          {/* Profilbilde og navn */}
          <div className="profile">
            <Link to="/profile">
              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="Profile"
                className="profile-pic"
              />
            </Link>
            <button onClick={logOut} className="logout-btn">
              Logg ut
            </button>
          </div>
        </div>
      ) : (
        // og eller om man ikke er logget inn vises log in knappen
        <button onClick={signInWithGoogle} className="login-btn">
          Log in
        </button>
      )}
    </nav>
  );
};

export default Navbar;
