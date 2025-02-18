import { useEffect, useState } from "react";
import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import RentalCard from "../pages/RentalCard";
import { Rental } from "../types/rental"; // Importer Rental-typen
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth"; // For å hente innlogget bruker
import TopBarEffect from "../components/topBar"; // Eller riktig sti
import "./Homepage.css";
import "./profile.css";
import "./cardGrid.css"; // Importer cardGrid.css for styling av griden
import "../components/topBar.css";

const ProfilePage: React.FC = () => {
  const [user] = useAuthState(auth);
  const [bio, setBio] = useState<string>("");
  const navigate = useNavigate();
  const [rentals, setRentals] = useState<Rental[]>([]); // Bruker state for annonser
  const [users, setUsers] = useState<{ [key: string]: { name: string; bio: string } }>({}); // Bruker state for eiernavn og bio
  const [loading, setLoading] = useState(true); // For å vise lastestatus

  useEffect(() => {
    const fetchData = async () => {
      try {
        const auth = getAuth();
        const user = auth.currentUser; // Hent den innloggede brukeren
        if (user) {
          // Spørring for å hente annonser som tilhører den innloggede brukeren
          const q = query(
            collection(db, "rentals"),
            where("ownerId", "==", user.uid) // Filtrer etter brukerens ID
          );
          const querySnapshot = await getDocs(q);
          const rentalsData: Rental[] = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Rental[];

          // Sorter etter createdAt, nyeste først
          rentalsData.sort((a, b) => b.createdAt - a.createdAt);

          setRentals(rentalsData);

          // Hent eierens navn og bio for hver annonse
          const ownerIds = rentalsData.map((rental) => rental.ownerId);
          const uniqueOwnerIds = Array.from(new Set(ownerIds)); // Unike ownerId-er

          // Hent brukerens navn og bio fra Firestore
          const usersData: { [key: string]: { name: string; bio: string } } = {};
          for (const ownerId of uniqueOwnerIds) {
            const userRef = doc(db, "users", ownerId);
            const userDoc = await getDoc(userRef);
            if (userDoc.exists()) {
              const userData = userDoc.data();
              usersData[ownerId] = {
                name: `${userData.firstName} ${userData.lastName}`,
                bio: userData.bio || "Ingen bio tilgjengelig", // Sett en standardtekst om bio ikke finnes
              };
            }
          }

          setUsers(usersData); // Sett inn brukerens navn og bio i state
        }
      } catch (error) {
        console.error("Feil ved henting av data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className="topBarProfile">
          <h1 className="info">Velkommen til profilen din!</h1>
          <div className="h2-container">
            {/* Vis brukerens bio */}
            <h2 className="bio">{users[getAuth().currentUser?.uid || ""]?.bio || "Her er din bio"}</h2>
            <button onClick={() => navigate("/settings")}>Rediger bio</button>
          </div>
        </div>
      </TopBarEffect>

      <section className="recent-listings">
        <h2>Mine annonser</h2>
        {loading ? (
          <p>Laster inn annonser...</p>
        ) : (
          <div className="cardGrid"> {/* Bruker cardGrid.css her */}
            {rentals.length > 0 ? (
              rentals.map((rental) => (
                <RentalCard
                  key={rental.id}
                  title={rental.title}
                  description={rental.description}
                  price={rental.price}
                  location={rental.location}
                  imageUrl={rental.imageUrl}
                  createdAt={rental.createdAt}
                  ownerName={users[rental.ownerId]?.name || "Ukjent eier"} // Bruker ownerName i stedet for ownerId
                />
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
