import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import RentalCard from "../pages/RentalCard"; // Correctly import RentalCard
import { Rental as RentalType } from "../types/rental"; // Import Rental as RentalType
import "./cardGrid.css"; // Import cardGrid styling

interface Rental extends RentalType {
  id: string; // Add id field
}

const SearchPage = () => {
  const [results, setResults] = useState<Rental[]>([]);
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: { name: string; phoneNumber: string } }>({});
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const searchTerm = searchParams.get("query")?.toLowerCase() || "";

    const fetchRentals = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const allRentals: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        const filteredRentals = allRentals.filter((rental) =>
          rental.title.toLowerCase().includes(searchTerm) ||
          rental.description.toLowerCase().includes(searchTerm)
        );

        filteredRentals.sort((a, b) => b.createdAt - a.createdAt);

        setResults(filteredRentals);

        const ownerIds = filteredRentals.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds));

        const ownerData: { [key: string]: { name: string; phoneNumber: string } } = {};
        for (const ownerId of uniqueOwnerIds) {
          const userRef = doc(db, "users", ownerId);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            ownerData[ownerId] = {
              name: `${userData.firstName} ${userData.lastName}`,
              phoneNumber: userData.phoneNumber || "Ukjent nummer",
            };
          }
        }

        setOwnerNames(ownerData);
      } catch (err) {
        setError("En feil skjedde ved henting av resultat.");
        console.error("Feil ved henting av data:", err);
      }
    };

    if (searchTerm) {
      fetchRentals();
    }
  }, [location.search]);

  return (
    <div className="search-page">
      {location.search && (
        <div>
          <h1>Søkeresultat for: {new URLSearchParams(location.search).get("query")}</h1>
          <div className="search-header-line"></div>
        </div>
      )}

      {error && <p>{error}</p>}

      <div className="cardGrid">
        {results.length > 0 ? (
          results.map((rental) => (
            <Link to={`/listing/${rental.id}`} key={rental.id} className="card-link">
              <RentalCard
                title={rental.title}
                description={rental.description}
                price={rental.price}
                location={rental.location}
                imageUrl={rental.imageUrl || ""}
                createdAt={rental.createdAt}
                ownerName={
                  ownerNames[rental.ownerId]
                    ? `${ownerNames[rental.ownerId].name} (Tlf: ${ownerNames[rental.ownerId].phoneNumber})`
                    : "Ukjent eier"
                }
                rentalRequest={false}
                isOwnerProfile={false}
                tag={rental.tag || ""}
              />
            </Link>
          ))
        ) : (
          <p>Ingenting funnet for dette søket.</p>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
