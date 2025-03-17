import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../services/firebase";
import RentalCard from "../pages/RentalCard";
import { Rental } from "../types/rental";
import TagFilter from "../components/TagFilter"; // Importer filteret
import "./Homepage.css";
import "./cardGrid.css";
import { Link } from "react-router-dom";

const availableTags = [
  "Bygg & verktøy",
  "Sport & fritid",
  "Hjem & hage",
  "Film & foto",
  "Elektronikk",
  "Kjøretøy",
  "Fest",
  "Annet"
];

const Homepage = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [filteredRentals, setFilteredRentals] = useState<Rental[]>([]);
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

        setRentals(rentalsData);
        setFilteredRentals(rentalsData);

        const ownerIds = Array.from(new Set(rentalsData.map((rental) => rental.ownerId)));
        const ownerData = await Promise.all(
          ownerIds.map(async (ownerId) => {
            const userRef = doc(db, "users", ownerId);
            const userDoc = await getDoc(userRef);
            return userDoc.exists()
              ? { id: ownerId, name: `${userDoc.data().firstName} ${userDoc.data().lastName}` }
              : { id: ownerId, name: "Ukjent eier" };
          })
        );

        setOwnerNames(ownerData.reduce((acc, owner) => ({ ...acc, [owner.id]: owner.name }), {}));
      } catch (error) {
        console.error("Feil ved henting av annonser:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRentals();
  }, []);

  // Filtrer annonsene basert på valgt tag og pris
  useEffect(() => {
    let filtered = rentals;

    if (selectedTag) {
      filtered = filtered.filter((rental) => rental.tag === selectedTag);
    }

    if (minPrice !== null) {
      filtered = filtered.filter((rental) => rental.price >= minPrice);
    }

    if (maxPrice !== null) {
      filtered = filtered.filter((rental) => rental.price <= maxPrice);
    }

    setFilteredRentals(filtered);
  }, [selectedTag, minPrice, maxPrice, rentals]);

  return (
    <div className="homepage">
      <div className="content-wrapper">
        {/* Tag filter på venstre side */}
        <TagFilter
          availableTags={availableTags}
          onSelectFilters={(tag, min, max) => {
            setSelectedTag(tag);
            setMinPrice(min);
            setMaxPrice(max);
          }}
        />

        {/* Hovedinnhold (kortene) */}
        <div className="main-content">
          <h2 className="section-title">Alle annonser</h2>
          {loading ? (
            <p>Laster inn annonser...</p>
          ) : (
            <div className="cardGrid">
              {filteredRentals.length > 0 ? (
                filteredRentals.map((rental) => (
                  <Link to={`/listing/${rental.id}`} key={rental.id} className="card-link">
                    <RentalCard
                      title={rental.title}
                      description={rental.description}
                      price={rental.price}
                      location={rental.location}
                      tag={rental.tag}
                      imageUrl={rental.imageUrl || "/default-image.jpg"}
                      createdAt={rental.createdAt}
                      ownerName={ownerNames[rental.ownerId] || "Ukjent eier"}
                    />
                  </Link>
                ))
              ) : (
                <p>Ingen annonser tilgjengelig.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Homepage;
