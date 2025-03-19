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
  const [showReviewsPopup, setShowReviewsPopup] = useState(false);

  const toggleReviewsPopup = () => {
    setShowReviewsPopup((prev) => !prev);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const q = query(collection(db, "rentals"), where("ownerId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        rentalsData.sort((a, b) => b.createdAt - a.createdAt);
        setRentals(rentalsData);

        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setBio(userData.bio || "Ingen bio tilgjengelig");
          setUsername(userData.userName ? `@${userData.userName}` : "Ingen brukernavn tilgjengelig");
        }

        const ownerIds = rentalsData.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds));

        const usersData: {
          [key: string]: { name: string; phoneNumber: string };
        } = {};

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

        setOwnerNames(usersData);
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
        const reviewsRef = collection(db, "reviewes");
        const q = query(reviewsRef, where("reviewedUserId", "==", user.uid));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setReviews([]);
          return;
        }

        const fetchedReviews: Review[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Review),
        }));

        setReviews(fetchedReviews);
      } catch (error) {
        console.error("Feil ved henting av anmeldelser:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchReviews();
    }
  }, [user]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null;

  const reviewCount = reviews.length;

  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className="topBarProfile">
          <div className="profileHeader">
            <img src={user?.photoURL || "/default-avatar.png"} alt="Profile" className="picture" />
            <div className="container1">
              <h2 className="name">{user?.displayName || "Ukjent bruker"}</h2>
              <p className="bio">{bio}</p>
            </div>
            <div className="reviewsContainer">
              <h3 className="reviewTitle">Vurderinger</h3>
              <p className="reviewText">
                {averageRating !== null
                  ? `⭐ ${averageRating.toFixed(1)} (${reviewCount} vurderinger)`
                  : "Ingen vurderinger enda"}
              </p>
              <button className="reviews-btn" onClick={toggleReviewsPopup}>
                Les vurderinger
              </button>
            </div>
          </div>
          <div className="container2">
            <h1 className="username">{username || "Ukjent bruker"}</h1>
          </div>
        </div>
      </TopBarEffect>

      {showReviewsPopup && (
        <div className="reviews-popup">
          <div className="reviews-popup-content">
            <button className="close-popup-btn" onClick={toggleReviewsPopup}>
              ✖
            </button>
            <h3>Vurderinger</h3>
            {reviews.length > 0 ? (
              <ul className="reviews-list">
                {reviews.map((review, index) => (
                  <li key={index} className="review-item">
                    <p className="review-rating">⭐ {review.rating}</p>
                    <p className="review-text">{review.reviewText}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Ingen vurderinger funnet.</p>
            )}
          </div>
        </div>
      )}

      <section className="recent-listings">
        <h2>Mine annonser</h2>
        {loading ? (
          <p>Laster inn annonser...</p>
        ) : (
          <div className="cardGrid">
            {" "}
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
                    ownerName={ownerNames[rental.ownerId]
                      ? `${ownerNames[rental.ownerId].name} (Tlf: ${ownerNames[rental.ownerId].phoneNumber})`
                      : "Ukjent eier"}
                    rentalRequest={rental.rentalRequest ?? false} // Default to false if undefined
                    isOwnerProfile={true} tag={""}                  />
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
