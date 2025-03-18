import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addRental } from "../services/rentalService";
import { auth } from "../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import "./AddRental.css";

const AddRental = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tag, setTag] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const availableTags = [
    "Bygg & verktøy",
    "Sport & fritid",
    "Hjem & hage",
    "Film & foto",
    "Elektronikk",
    "Kjøretøy",
    "Fest",
    "Annet",
  ];
  const [rentalRequest] = useState(false);

  const handleTagChange = (selectedTag: string) => {
    setTag(prevTag => (prevTag === selectedTag ? "" : selectedTag)); // Fjern hvis samme tag klikkes igjen
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return alert("Du må være logget inn");

    const newRental = {
      title,
      description,
      price: parseFloat(price),
      location,
      imageUrl,
      tag,
      ownerId: user.uid,
      rentalRequest,
    };

    setLoading(true);
    try {
      const id = await addRental(newRental);
      navigate(`/listing/${id}`);
    } catch (error) {
      alert("Fikk ikke til å lage annonse");
    }
    setLoading(false);
  };

  return (
    <div className="add-rental">
      <form onSubmit={handleSubmit}>
        <h2>Lag annonse</h2>
        <input
          type="text"
          placeholder="Tittel"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Beskrivelse"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Pris"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0"
          required
        />
        <input
          type="text"
          placeholder="Sted"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Bilde (URL)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <div>
          <h3>Velg en tag:</h3>
          <div className="checkbox-group">
            {availableTags.map(t => (
              <label key={t} className="checkbox-label">
                <input
                  type="checkbox" // Holder utseendet som checkbox
                  value={t}
                  checked={tag === t} // Kun én kan være valgt
                  onChange={() => handleTagChange(t)}
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
          <p>Valgt tag: {tag || "Ingen valgt"}</p>
        </div>

        {imageUrl && (
          <img src={imageUrl} alt="Preview" className="image-preview" />
        )}
        <button type="submit" disabled={loading}>
          {loading ? "Legger ut..." : "Legg ut"}
        </button>
      </form>
    </div>
  );
};

export default AddRental;
