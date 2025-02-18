import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import RentalCard from "../pages/RentalCard";
import { Rental } from "../types/rental"; // Importer Rental-typen
import "./Homepage.css";
import "./cardGrid.css";
import { Link } from "react-router-dom";

const Homepage = () => {
  const [rentals, setRentals] = useState<Rental[]>([]); // State for annonser
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: string }>({}); // State for eiernavn
  const [loading, setLoading] = useState(true); // Lastestatus

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => {
          const rentalData = doc.data();

          // Sørg for at alle nødvendige felter finnes før du lager et Rental-objekt
          const rental: Rental = {
            id: doc.id,
            title: rentalData.title || "", // Fallback dersom feltene mangler
            description: rentalData.description || "",
            price: rentalData.price || 0, // Du kan bruke en standardverdi her hvis nødvendig
            location: rentalData.location || "",
            imageUrl: rentalData.imageUrl || "", // Hvis du har bilde-URL
            createdAt: rentalData.createdAt || 0, // Lager som tidsstempel (sekunder eller millisekunder)
            ownerId: rentalData.ownerId || "", // Sørg for at ownerId er definert
          };

          return rental;
        });

        // Sorter etter createdAt, nyeste først
        rentalsData.sort((a, b) => b.createdAt - a.createdAt);

        setRentals(rentalsData);

        // Hent ownerNames for hver annonse
        const ownerIds = rentalsData.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds)); // Få unike ownerId-er

        // Hent navn for hver eier
        const ownerNamesData: { [key: string]: string } = {};
        for (const ownerId of uniqueOwnerIds) {
          const userRef = doc(db, "users", ownerId);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            ownerNamesData[
              ownerId
            ] = `${userData.firstName} ${userData.lastName}`;
          }
        }

        setOwnerNames(ownerNamesData); // Lagre eierens navn
      } catch (error) {
        console.error("Feil ved henting av annonser:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRentals();
  }, []);

  return (
    <div className="homepage">
      <section className="recent-listings">
        <h2>Nye annonser</h2>
        {loading ? (
          <p>Laster inn annonser...</p>
        ) : (
          <div className="cardGrid">
            {rentals.length > 0 ? (
              rentals.map((rental) => (
                <Link
                  to={`/listing/${rental.id}`}
                  key={rental.id}
                  className="card-link"
                >
                  <RentalCard
                    key={rental.id}
                    title={rental.title}
                    description={rental.description}
                    price={rental.price}
                    location={rental.location}
                    imageUrl={rental.imageUrl}
                    createdAt={rental.createdAt} // Sender tidsstempel som number
                    ownerName={ownerNames[rental.ownerId] || "Ukjent eier"}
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
