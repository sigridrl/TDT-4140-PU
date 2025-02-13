import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";

// definerer typene for leie i databasen
interface Rental {
  title: string;
  description: string;
  location: string;
  price: number;
  ownerId: string;
  createdAt: { seconds: number };
  imageUrl: string;
}

const SearchPage = () => {
  const [results, setResults] = useState<Rental[]>([]);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const searchTerm = searchParams.get("query")?.toLowerCase() || "";

    const handleSearch = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "rentals"));
        const allResults = querySnapshot.docs.map((doc) => doc.data() as Rental);
        const filteredResults = allResults.filter((rental) =>
          rental.title.toLowerCase().includes(searchTerm) ||
          rental.description.toLowerCase().includes(searchTerm)
        );
        
        setResults(filteredResults);
        setError(filteredResults.length === 0 ? "" : "");
      } catch (err) {
        setError("En feil skjedde ved henting av resultat.");
      }
    };

    if (searchTerm) {
      handleSearch();
    }
  }, [location.search]);

  return (
    <>
      <div className="search-page">
        {location.search && (
          <div>
            <h1>Søkeresultat for: {new URLSearchParams(location.search).get("query")}</h1>
            <div className="search-header-line"></div>
          </div>
        )}

        {error && <p>{error}</p>}

        <div className="search-results">
          {results.length > 0 ? (
            results.map((result, index) => (
              <div key={index} className="search-result">
                <h2>{result.title}</h2>
                <p><strong>Beskrivelse:</strong> {result.description}</p>
                <p><strong>Sted:</strong> {result.location}</p>
                <p><strong>Pris per dag:</strong> {result.price}</p>
                <p><strong>Owner ID:</strong> {result.ownerId}</p>
                <p><strong>Publisert:</strong> {new Date(result.createdAt.seconds * 1000).toLocaleString()}</p>
                {result.imageUrl && <img src={result.imageUrl} alt={result.title} />}
              </div>
            ))
          ) : (
            <p>Ingenting funnet for dette søket.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default SearchPage;