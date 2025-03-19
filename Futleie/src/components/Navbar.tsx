import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { db, auth, signInWithGoogle, logOut } from "../services/firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { Bell, MessageCircle, Plus, Settings, Search } from "lucide-react"; // bare for ikoner
import "./Navbar.css";

const Navbar = () => {
  const [user, setUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [notifications, setNotifications] = useState<string[]>([]); // State for notifications
  const [showNotifications, setShowNotifications] = useState(false); // State for popup visibility
  const notificationsRef = useRef<HTMLDivElement>(null); // Ref for the notifications popup
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false); // Close popup when clicking outside
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          setNotifications(userDoc.data().notifications || []);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    }
  };

  const toggleNotifications = () => {
    if (!showNotifications) {
      fetchNotifications(); // Fetch notifications when opening the popup
    }
    setShowNotifications((prev) => !prev);
  };

  const deleteNotification = async (index: number) => {
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid);
        const updatedNotifications = [...notifications];
        updatedNotifications.splice(index, 1); // Remove the notification at the given index
        await updateDoc(userRef, { notifications: updatedNotifications });
        setNotifications(updatedNotifications); // Update the UI
      } catch (error) {
        console.error("Error deleting notification:", error);
      }
    }
  };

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
          <button className="icon-btn" onClick={toggleNotifications}>
            <Bell size={24} />
          </button>
          {showNotifications && (
            <div className="notifications-popup" ref={notificationsRef}>
              {notifications.length > 0 ? (
                <ul>
                  {notifications.map((notification, index) => (
                    <li key={index} className="notification-item">
                      <span>{notification}</span>
                      <button
                        className="delete-notification-btn"
                        onClick={() => deleteNotification(index)}
                      >
                        X
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Ingen varslinger</p>
              )}
            </div>
          )}
          {/* Profilbilde og navn */}
          <div className="profile">
            <Link to="/profile">
              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="Profile"
                className="profile-pic"
              />
            </Link>
            <button
             onClick={async () => {
                   try {
                  await logOut(); // Log out the user
                navigate("/"); // Redirect to the homepage
                } catch (error) {
                 console.error("Error logging out:", error);
               }
             }}
            className="logout-btn"
              >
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
