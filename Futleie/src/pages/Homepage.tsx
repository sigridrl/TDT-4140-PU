import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../services/firebase";
import RentalCard from "../pages/RentalCard";
import TagFilter from "../components/TagFilter";
import { Rental } from "../types/rental";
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
  const [matchingRentals, setMatchingRentals] = useState<Rental[]>([]);
  const [recentRentals, setRecentRentals] = useState<Rental[]>([]);
  const [filteredRentals, setFilteredRentals] = useState<Rental[]>([]);
  const [ownerNames, setOwnerNames] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserSearchesAndRentals = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        const searches: string[] = userSnap.exists()
          ? userSnap.data().recentSearches || []
          : [];
        setRecentSearches(searches);

        const querySnapshot = await getDocs(collection(db, "rentals"));
        const rentalsData: Rental[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Rental[];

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

        matching.sort((a, b) => b.createdAt - a.createdAt);
        recent.sort((a, b) => b.createdAt - a.createdAt);

        setMatchingRentals(matching);
        setRecentRentals(recent);
        setRentals(rentalsData);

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

    fetchUserSearchesAndRentals();
  }, []);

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

  const isFilterActive = selectedTag || minPrice !== null || maxPrice !== null;

  return (
    <div className="homepage">
      <div className="content-wrapper">
        <TagFilter
          availableTags={availableTags}
          onSelectFilters={(tag, min, max) => {
            setSelectedTag(tag);
            setMinPrice(min);
            setMaxPrice(max);
          }}
        />

        <div className="main-content">
          {isFilterActive ? (
            <>
              <h2 className="section-title">Filtrerte annonser</h2>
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
            </>
          ) : (
            <>
              {recentSearches.length > 0 && matchingRentals.length > 0 && (
                <section className="recent-listings">
                  <h2>Personlige anbefalinger</h2>
                  {loading ? (
                    <p>Laster inn annonser...</p>
                  ) : (
                    <div className="cardGrid">
                      {matchingRentals.map((rental) => (
                        <Link to={`/listing/${rental.id}`} key={rental.id} className="card-link">
                          <RentalCard
                            title={rental.title}
                            description={rental.description}
                            price={rental.price}
                            location={rental.location}
                            tag={rental.tag || ""}
                            imageUrl={rental.imageUrl || "/default-image.jpg"}
                            createdAt={rental.createdAt}
                            ownerName={ownerNames[rental.ownerId] || "Ukjent eier"}
                            rentalRequest={false}
                            isOwnerProfile={false}
                          />
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              )}

              <section className="recent-listings">
                <h2>Nye annonser</h2>
                {loading ? (
                  <p>Laster inn annonser...</p>
                ) : (
                  <div className="cardGrid">
                    {recentRentals.length > 0 ? (
                      recentRentals.map((rental) => (
                        <Link to={`/listing/${rental.id}`} key={rental.id} className="card-link">
                          <RentalCard
                            title={rental.title}
                            description={rental.description}
                            price={rental.price}
                            location={rental.location}
                            tag={rental.tag || ""}
                            imageUrl={rental.imageUrl || "/default-image.jpg"}
                            createdAt={rental.createdAt}
                            ownerName={ownerNames[rental.ownerId] || "Ukjent eier"}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Homepage;
