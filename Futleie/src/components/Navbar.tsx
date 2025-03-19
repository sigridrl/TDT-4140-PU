import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { db, auth, signInWithGoogle, logOut } from "../services/firebase";
import { doc, updateDoc, getDoc, query, collection, where, getDocs } from "firebase/firestore"; // Added necessary imports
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
          const notificationsData = userDoc.data().notifications || [];
          console.log("Fetched notifications from database:", notificationsData); // Debugging log
          setNotifications(notificationsData);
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

  const handleNotificationResponse = async (index: number, accepted: boolean) => {
    if (user) {
      try {
        const notification = notifications[index];

        if (!notification) {
          console.error("Notification is blank or undefined.");
          return;
        }

        console.log("Processing notification:", notification); // Debugging log

        // Parse the notification JSON
        let notificationData;
        try {
          notificationData = JSON.parse(notification);
        } catch (error) {
          console.error("Invalid notification format:", notification);
          return;
        }

        const { type, renterFullName, rentalTitle, startDate, endDate, price, customPrice } = notificationData;

        if (!renterFullName || !rentalTitle || !startDate || !endDate || (type === "request" && !price) || (type === "bid" && !customPrice)) {
          console.error("Invalid notification data:", notificationData);
          return;
        }

        // Split full name into first and last name
        const [firstName, ...lastNameParts] = renterFullName.split(" ");
        const lastName = lastNameParts.join(" ");

        // Fetch the renter's user document by matching the full name
        const renterQuery = query(
          collection(db, "users"),
          where("firstName", "==", firstName),
          where("lastName", "==", lastName)
        );
        const renterQuerySnapshot = await getDocs(renterQuery);

        if (renterQuerySnapshot.empty) {
          console.error("Renter document does not exist.");
          return;
        }

        const renterDoc = renterQuerySnapshot.docs[0];
        const renterRef = renterDoc.ref;

        const renterNotifications = renterDoc.data().notifications || [];
        const responseMessage = accepted
          ? type === "request"
            ? `Utleier godkjente forespørselen for "${rentalTitle}" fra ${startDate} til ${endDate}.`
            : `Utleier godkjente budet på ${customPrice} kr per dag for "${rentalTitle}" fra ${startDate} til ${endDate}.`
          : type === "request"
          ? `Utleier avslo forespørselen for "${rentalTitle}" fra ${startDate} til ${endDate}.`
          : `Utleier avslo budet på ${customPrice} kr per dag for "${rentalTitle}" fra ${startDate} til ${endDate}.`;

        console.log("Adding response notification:", responseMessage); // Debugging log
        await updateDoc(renterRef, {
          notifications: [...renterNotifications, responseMessage],
        });

        // Remove the notification for the owner
        const updatedNotifications = [...notifications];
        updatedNotifications.splice(index, 1);
        const ownerRef = doc(db, "users", user.uid);
        await updateDoc(ownerRef, { notifications: updatedNotifications });

        // Update the local state
        setNotifications(updatedNotifications);
        console.log("Notification successfully processed and removed.");
      } catch (error) {
        console.error("Error handling notification response:", error);
      }
    }
  };

  const handleDismissNotification = async (index: number) => {
    if (user) {
      try {
        // Remove the notification for the owner
        const updatedNotifications = [...notifications];
        updatedNotifications.splice(index, 1);
        const ownerRef = doc(db, "users", user.uid);
        await updateDoc(ownerRef, { notifications: updatedNotifications });

        // Update the local state
        setNotifications(updatedNotifications);
        console.log("Notification dismissed.");
      } catch (error) {
        console.error("Error dismissing notification:", error);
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
                  {notifications.map((notification, index) => {
                    console.log("Processing notification for rendering:", notification); // Debugging log

                    let notificationData;
                    let isRequest = false;

                    try {
                      notificationData = JSON.parse(notification);
                      isRequest = notificationData.type === "request" || notificationData.type === "bid";
                    } catch (error) {
                      // If parsing fails, it's a plain string (response notification)
                      notificationData = notification;
                    }

                    return (
                      <li key={index} className="notification-item">
                        <span>
                          {isRequest ? (
                            notificationData.type === "request" ? (
                              `${notificationData.renterFullName} ønsker å leie "${notificationData.rentalTitle}" fra ${notificationData.startDate} til ${notificationData.endDate} for ${notificationData.price} kr per dag (totalt ${notificationData.totalPrice} kr).`
                            ) : (
                              `${notificationData.renterFullName} har foreslått en pris på ${notificationData.customPrice} kr per dag for "${notificationData.rentalTitle}" fra ${notificationData.startDate} til ${notificationData.endDate} (totalt ${notificationData.totalPrice} kr).`
                            )
                          ) : (
                            notificationData // Plain string for response notifications
                          )}
                        </span>
                        <div className="notification-actions">
                          {isRequest ? (
                            <>
                              <button
                                className="accept-btn"
                                onClick={() => handleNotificationResponse(index, true)}
                              >
                                Godta
                              </button>
                              <button
                                className="reject-btn"
                                onClick={() => handleNotificationResponse(index, false)}
                              >
                                Avslå
                              </button>
                            </>
                          ) : (
                            <button
                              className="dismiss-btn"
                              onClick={() => handleDismissNotification(index)}
                            >
                              Lukk
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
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
