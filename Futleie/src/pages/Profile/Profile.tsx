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
import RentalCard from "../../pages/RentalCard";
import { Rental } from "../../types/rental";
import { getAuth } from "firebase/auth";
import { useAuthState } from 'react-firebase-hooks/auth';
import TopBarEffect from "../../components/topBar";
import { Link } from "react-router-dom";
import "./profile.css";
import "../cardGrid.css";
import "../../components/topBar.css";
import { Review } from "../../types/review";

const ProfilePage: React.FC = () => {
  const [user] = useAuthState(getAuth());
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: { name: string; phoneNumber: string; } }>({});
  const [username, setUsername] = useState<string>("Ukjent bruker");
  const [bio, setBio] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);


  useEffect(() => {
    const fetchData = async () => {
      if (!user) return; // Exit if user is not logged in

      try {
        // Hente utleieannonser for brukeren
        const q = query(
          collection(db, "rentals"),
          where("ownerId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        // Sortere annonser etter createdAt (nyeste først)
        rentalsData.sort((a, b) => b.createdAt - a.createdAt);
        setRentals(rentalsData);

        // Hente bio og brukernavn for brukeren
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setBio(userData.bio || "Ingen bio tilgjengelig");
          setUsername(userData.userName ? `@${userData.userName}` : "Ingen brukernavn tilgjengelig");
        }

        // Hente navn og telefonnummer for eiere av utleieannonser
        const ownerIds = rentalsData.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds));

        const usersData: { [key: string]: { name: string; phoneNumber: string } } = {};

        for (const ownerId of uniqueOwnerIds) {
          const ownerRef = doc(db, "users", ownerId);
          const ownerDoc = await getDoc(ownerRef);
          if (ownerDoc.exists()) {
            const ownerData = ownerDoc.data();
            usersData[ownerId] = {
              name: `${ownerData.firstName} ${ownerData.lastName}`,
              phoneNumber: ownerData.phoneNumber || "Ukjent nummer",
            };
          }
        }

        setOwnerNames(usersData); // Oppdaterer state med eier-informasjon
      } catch (error) {
        console.error("Feil ved henting av data:", error);

      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!user) return;

      setLoading(true);

      try {
        const reviewsRef = collection(db, "reviews"); // Sjekk at collection-navnet er riktig
        const q = query(reviewsRef, where("reviewedUserId", "==", user.uid));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          console.log("Ingen anmeldelser funnet for brukeren.");
          setReviews([]);
          return;
        }

        const fetchedReviews: Review[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Review),
        }));

        console.log("Antall reviews hentet:", fetchedReviews.length);
        setReviews(fetchedReviews);
      } catch (error) {
        console.error("Feil ved henting av anmeldelser:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [user]);

  useEffect(() => {
    console.log("Brukerens ID:", user?.uid);
  }, [user]);

  // Beregn gjennomsnittlig vurdering
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null;

  const reviewCount = reviews.length;

  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className="topBarProfile">
          <div className="profileHeader">
            {/* Profilbilde */}
            <img src={user?.photoURL || "/default-avatar.png"} alt="Profile" className="picture" />

            {/* Navn og bio */}
            <div className="container1">
              <h2 className="name">{user?.displayName || "Ukjent bruker"}</h2>
              <p className="bio">{bio}</p>
            </div>
            {/* Vurderinger */}
            <div className="reviewsContainer">
              <h3 className="reviewTitle">Vurderinger</h3>
              <p className="reviewText">
                {averageRating !== null
                  ? `⭐ ${averageRating.toFixed(1)} (${reviewCount} vurderinger)`
                  : "Ingen vurderinger enda"}
              </p>
            </div>
          </div>

          {/* Brukernavn under bildet */}
          <div className="container2">
            <h1 className="username">{username || "Ukjent bruker"}</h1>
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
                  key={rental.id} className="card-link"
                >
                  <RentalCard
                    title={rental.title}
                    description={rental.description}
                    price={rental.price}
                    location={rental.location}
                    imageUrl={rental.imageUrl}
                    createdAt={rental.createdAt}
                    ownerName={ownerNames[rental.ownerId]
                      ? `${ownerNames[rental.ownerId].name} (Tlf: ${ownerNames[rental.ownerId].phoneNumber})`
                      : "Ukjent eier"
                    }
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
