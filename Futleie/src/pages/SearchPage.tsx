import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import RentalCard from "../pages/RentalCard"; // Importer RentalCard-komponenten
import { Rental as RentalType } from "../types/rental"; // Importer Rental som RentalType for å unngå navnekonflikt
import "./cardGrid.css"; // Importer cardGrid-styling

// Definerer typen for leie i databasen, men bruker RentalType for å unngå konflikter
interface Rental extends RentalType {
  id: string; // Legg til id-feltet
}

const SearchPage = () => {
  const [results, setResults] = useState<Rental[]>([]); // State for leieannonser hentet fra Firestore
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: { name: string, phoneNumber: string } }>({}); // Eierens navn og telefonnummer etter ID
  const [error, setError] = useState(""); // Feilmelding
  const location = useLocation(); // Hent URL søkeparametre

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const searchTerm = searchParams.get("query")?.toLowerCase() || ""; // Finner søkeordet

    const fetchRentals = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const allRentals: Rental[] = querySnapshot.docs.map(doc => ({
          id: doc.id, // Sett id-feltet
          ...doc.data()
        })) as Rental[];

        // Filtrer resultatene basert på søketerm
        const filteredRentals = allRentals.filter((rental) =>
          rental.title.toLowerCase().includes(searchTerm) ||
          rental.description.toLowerCase().includes(searchTerm)
        );

        // Sorter etter createdAt (nyeste først)
        filteredRentals.sort((a, b) => b.createdAt - a.createdAt);

        setResults(filteredRentals);

        // Få unike ownerId-er for å hente eiernes navn og telefonnummer
        const ownerIds = filteredRentals.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds)); // Få unike ownerId-er

        // Hent eiernavn og telefonnummer for hver unik ownerId
        const ownerData: { [key: string]: { name: string, phoneNumber: string } } = {};
        for (const ownerId of uniqueOwnerIds) {
          const userRef = doc(db, "users", ownerId);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            ownerData[ownerId] = {
              name: `${userData.firstName} ${userData.lastName}`,
              phoneNumber: userData.phoneNumber || "Ukjent nummer", // Hent telefonnummer
            };
          }
        }

        setOwnerNames(ownerData); // Lagre eierens navn og telefonnummer

      } catch (err) {
        setError("En feil skjedde ved henting av resultat.");
        console.error("Feil ved henting av data:", err);
      }
    };

    if (searchTerm) {
      fetchRentals();
    }
  }, [location.search]); // Kjør effekt når søkeparametrene i URL-en endres

  return (
    <div className="search-page">
      {location.search && (
        <div>
          <h1>Søkeresultat for: {new URLSearchParams(location.search).get("query")}</h1>
          <div className="search-header-line"></div>
        </div>
      )}

      {error && <p>{error}</p>}

      <div className="cardGrid"> {/* Apply the cardGrid class here */}
        {results.length > 0 ? (
          results.map((rental, index) => (
            <Link
              to={`/listing/${rental.id}`}
              key={index}
              className="rental-link"
              style={{ textDecoration: 'none', color: 'inherit' }} // Remove underline and inherit text color
            >
              <RentalCard
                title={rental.title}
                description={rental.description}
                price={rental.price}
                location={rental.location}
                imageUrl={rental.imageUrl || ""} // Håndter valgfritt bilde-URL
                createdAt={rental.createdAt} // Bruk den direkte, som et tidsstempel
                ownerName={ownerNames[rental.ownerId]
                  ? `${ownerNames[rental.ownerId].name} (Tlf: ${ownerNames[rental.ownerId].phoneNumber})`
                  : "Ukjent eier"
                }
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