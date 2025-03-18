import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../services/firebase";
import RentalCard from "../pages/RentalCard";
import { Rental } from "../types/rental";
import "./Homepage.css";
import "./cardGrid.css";
import { Link } from "react-router-dom";

const Homepage = () => {
  const [matchingRentals, setMatchingRentals] = useState<Rental[]>([]);
  const [recentRentals, setRecentRentals] = useState<Rental[]>([]);
  const [ownerNames, setOwnerNames] = useState<{
    [key: string]: { name: string; phoneNumber: string };
  }>({});
  const [loading, setLoading] = useState(true);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const fetchUserSearchesAndRentals = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        // 🔹 Hent brukerens siste søk
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        let searches: string[] = userSnap.exists()
          ? userSnap.data().recentSearches || []
          : [];
        setRecentSearches(searches);

        // 🔹 Hent alle annonser
        const querySnapshot = await getDocs(collection(db, "rentals"));
        let rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        // 🔹 Filtrer annonser basert på brukerens søk
        let matching: Rental[] = [];
        let recent: Rental[] = [];

        rentalsData.forEach((rental) => {
          const matchesSearch = searches.some(
            (search) =>
              rental.title.toLowerCase().includes(search.toLowerCase()) ||
              rental.description.toLowerCase().includes(search.toLowerCase()) ||
              rental.location.toLowerCase().includes(search.toLowerCase())
          );

          if (matchesSearch) {
            matching.push(rental);
          } else {
            recent.push(rental);
          }
        });

        // 🔹 Sorter begge lister etter `createdAt` (nyeste først)
        matching.sort((a, b) => b.createdAt - a.createdAt);
        recent.sort((a, b) => b.createdAt - a.createdAt);

        setMatchingRentals(matching);
        setRecentRentals(recent);

        // 🔹 Hent eierdata parallelt for bedre ytelse
        const ownerIds = Array.from(
          new Set(rentalsData.map((rental) => rental.ownerId))
        );
        const ownerData = await Promise.all(
          ownerIds.map(async (ownerId) => {
            const userRef = doc(db, "users", ownerId);
            const userDoc = await getDoc(userRef);
            return userDoc.exists()
              ? {
                  id: ownerId,
                  name: `${userDoc.data().firstName} ${
                    userDoc.data().lastName
                  }`,
                  phoneNumber: userDoc.data().phoneNumber || "Ukjent nummer",
                }
              : {
                  id: ownerId,
                  name: "Ukjent eier",
                  phoneNumber: "Ukjent nummer",
                };
          })
        );

        setOwnerNames(
          ownerData.reduce(
            (acc, owner) => ({
              ...acc,
              [owner.id]: { name: owner.name, phoneNumber: owner.phoneNumber },
            }),
            {}
          )
        );
      } catch (error) {
        console.error("Feil ved henting av annonser:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserSearchesAndRentals();
  }, []);

  return (
    <div className="homepage">
      {/* 🔹 Seksjon 1: Basert på brukerens søk */}
      {recentSearches.length > 0 && matchingRentals.length > 0 && (
        <section className="recent-listings">
          <h2>Personlige anbefalinger</h2>
          {loading ? (
            <p>Laster inn annonser...</p>
          ) : (
            <div className="cardGrid">
              {matchingRentals.map((rental) => (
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
                    tag={rental.tag || ""} // Use the correct property name 'tag'
                    imageUrl={rental.imageUrl || "/default-image.jpg"}
                    createdAt={rental.createdAt}
                    ownerName={ownerNames[rental.ownerId]?.name || "Ukjent eier"}
                    rentalRequest={false}
                    isOwnerProfile={false}
                  />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 🔹 Seksjon 2: Nyeste annonser */}
      <section className="recent-listings">
        <h2>Nye annonser</h2>
        {loading ? (
          <p>Laster inn annonser...</p>
        ) : (
          <div className="cardGrid">
            {recentRentals.length > 0 ? (
              recentRentals.map((rental) => (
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
                    tag={rental.tag || ""} // Use the correct property name 'tag'
                    imageUrl={rental.imageUrl || "/default-image.jpg"}
                    createdAt={rental.createdAt}
                    ownerName={
                      ownerNames[rental.ownerId]?.name || "Ukjent eier"
                    }
                    rentalRequest={false}
                    isOwnerProfile={false}
                  />
                </Link>
              ))
            ) : (
              <p>Ingen annonser tilgjengelig.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Homepage;
