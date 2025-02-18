import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import RentalCard from "../pages/RentalCard"; // Import RentalCard component
import { Rental } from "../types/rental"; // Import the Rental type
import "./Homepage.css";
import "./cardGrid.css";
import { Link } from "react-router-dom";

const Homepage = () => {
  const [rentals, setRentals] = useState<Rental[]>([]); // State for rentals
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: { name: string; phoneNumber: string } }>({}); // State for owner info (name + phone number)
  const [loading, setLoading] = useState(true); // Loading state

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        // Get all rentals from Firestore
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => {
          const rentalData = doc.data();

          // Ensure all required fields are present before creating a Rental object
          const rental: Rental = {
            id: doc.id,
            title: rentalData.title || "",
            description: rentalData.description || "",
            price: rentalData.price || 0,
            location: rentalData.location || "",
            imageUrl: rentalData.imageUrl || "",
            createdAt: rentalData.createdAt || 0,
            ownerId: rentalData.ownerId || "",
          };

          return rental;
        });

        // Sort rentals by creation date (newest first)
        rentalsData.sort((a, b) => b.createdAt - a.createdAt);

        setRentals(rentalsData);

        // Get unique owner IDs from rentals
        const ownerIds = rentalsData.map((rental) => rental.ownerId);
        const uniqueOwnerIds = Array.from(new Set(ownerIds)); // Get unique ownerIds

        // Fetch names and phone numbers for each owner
        const ownerNamesData: { [key: string]: { name: string; phoneNumber: string } } = {};
        for (const ownerId of uniqueOwnerIds) {
          const userRef = doc(db, "users", ownerId);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            ownerNamesData[ownerId] = {
              name: `${userData.firstName} ${userData.lastName}`,
              phoneNumber: userData.phoneNumber || "Ukjent nummer", // Default if phone number is not available
            };
          }
        }

        setOwnerNames(ownerNamesData); // Store owner info
      } catch (error) {
        console.error("Feil ved henting av annonser:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRentals();
  }, []); // Empty dependency array means this runs only once when the component mounts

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
                  to={`/listing/${rental.id}`} // Navigate to rental details page
                  key={rental.id} className="card-link"
                >
                  <RentalCard
                    title={rental.title}
                    description={rental.description}
                    price={rental.price}
                    location={rental.location}
                    imageUrl={rental.imageUrl}
                    createdAt={rental.createdAt} // Pass timestamp as a number
                    ownerName={ownerNames[rental.ownerId]
                      ? `${ownerNames[rental.ownerId].name} (Tlf: ${ownerNames[rental.ownerId].phoneNumber})`
                      : "Ukjent eier"
                    } // Display owner's name and phone number in the desired format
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
