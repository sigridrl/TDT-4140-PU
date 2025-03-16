import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../../services/firebase";
import RentalCard from "../../pages/RentalCard"; // Import RentalCard component
import { Rental } from "../../types/rental"; // Import the Rental type
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth"; // For getting the logged-in user
import { useAuthState } from "react-firebase-hooks/auth"; // Hook for user auth state
import TopBarEffect from "../../components/topBar"; // Import TopBar component
import { Link } from "react-router-dom"; // Import Link for navigation
import "./profile.css";
import "../cardGrid.css"; // Import cardGrid.css for styling the grid
import "../../components/topBar.css";

const ProfilePage: React.FC = () => {
  const [user] = useAuthState(getAuth()); // Use the auth hook to get user
  const [picture, setPicture] = useState<string>("");
  const [bio, setBio] = useState<string>(""); // User's own bio
  const [rentals, setRentals] = useState<Rental[]>([]); // Rentals by user
  const [ownerNames, setOwnerNames] = useState<{
    [key: string]: { name: string; phoneNumber: string };
  }>({}); // Object to store owner info
  const [loading, setLoading] = useState(true); // Loading state
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return; // Exit if user is not logged in

      try {
        // Get rentals for the logged-in user
        const q = query(
          collection(db, "rentals"),
          where("ownerId", "==", user.uid) // Filter by the current user's ID
        );
        const querySnapshot = await getDocs(q);
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        // Sort rentals by createdAt (newest first)
        rentalsData.sort((a, b) => b.createdAt - a.createdAt);
        setRentals(rentalsData);

        // Fetch user's own bio and name
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setBio(userData.bio || "Ingen bio tilgjengelig");
          setPicture(user?.photoURL || "/default-avatar.png");
        }

        // Fetch names and phone numbers for rental owners
        const ownerIds = rentalsData.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds)); // Get unique ownerIds

        const usersData: {
          [key: string]: { name: string; phoneNumber: string };
        } = {};

        for (const ownerId of uniqueOwnerIds) {
          const userRef = doc(db, "users", ownerId);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            usersData[ownerId] = {
              name: `${userData.firstName} ${userData.lastName}`, // Combining first and last names
              phoneNumber: userData.phoneNumber || "Ukjent nummer", // Default phone number if not present
            };
          }
        }

        setOwnerNames(usersData); // Update state with all owner info
      } catch (error) {
        console.error("Feil ved henting av data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]); // Depend on 'user', the effect will rerun when the user changes

  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className="topBarProfile">
          <img
            src={picture || "/default-avatar.png"}
            alt="Profile"
            className="picture"
          />
          <h1 className="info">Velkommen til profilen din!</h1>
          <div className="h2-container">
            {/* Display the user's bio */}
            <h2 className="bio">{bio}</h2>
            <button onClick={() => navigate("/settings")}>Rediger bio</button>
          </div>
        </div>
      </TopBarEffect>

      <section className="recent-listings">
        <h2>Mine annonser</h2>
        {loading ? (
          <p>Laster inn annonser...</p>
        ) : (
          <div className="cardGrid">
            {" "}
            {/* Use cardGrid.css here */}
            {rentals.length > 0 ? (
              rentals.map((rental) => (
                <Link
                  to={`/listing/${rental.id}`}
                  key={rental.id}
                  className="card-link"
                >
                  <RentalCard
                    title={rental.title}
                    description={rental.description}
                    price={rental.price}
                    location={rental.location}
                    imageUrl={rental.imageUrl}
                    createdAt={rental.createdAt}
                    ownerName={
                      ownerNames[rental.ownerId]
                        ? `${ownerNames[rental.ownerId].name} (Tlf: ${
                            ownerNames[rental.ownerId].phoneNumber
                          })`
                        : "Ukjent eier"
                    }
                    rentalRequest={rental.rentalRequest}
                    isOwnerProfile={true}
                  />
                </Link>
              ))
            ) : (
              <p>Du har ingen annonser.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default ProfilePage;
