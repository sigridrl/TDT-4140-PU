import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { auth, signInWithGoogle, logOut } from "../services/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { Bell, MessageCircle, Plus } from "lucide-react"; // bare for ikoner
import "./Navbar.css";

const Navbar = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <nav className="navbar">
      {/* Logo? viss vi skal lage en selv */}
      <Link to="/" className="logo">
        Futleie
      </Link>

      {/* søkefelt, */}
      <input type="text" placeholder="Search..." className="search-bar" />

      {/* knapper: vvises bare om man er logget inn */}
      {user ? (
        <div className="nav-actions">
          <Link to="/create" className="create-btn">
            <Plus size={16} /> Create Listing
          </Link>
          <button className="icon-btn">
            <MessageCircle size={24} />
          </button>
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
            <span>{user.displayName || "User"}</span>
            <button onClick={logOut} className="logout-btn">
              Logout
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
