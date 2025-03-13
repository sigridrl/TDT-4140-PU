import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRental, updateRental, deleteRental } from "../services/rentalService";
import { auth } from "../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { getUser } from "../services/userService"; 
import "./AddRental.css";

const EditRental = () => {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth);
  const [, setIsAdmin] = useState<boolean>(false);
  const [rental, setRental] = useState<any>(null);
  const navigate = useNavigate();
  const availableTags = ["Bygg & verktøy", "Sport & fritid", "Hjem & hage", "Film & foto", "Elektronikk", "Kjøretøy", "Fest" , "Annet"];

  useEffect(() => {
    const fetchRental = async () => {
      if (!id) return;
      const data = await getRental(id);
      if (data) {
        setRental(data);
        if (data.ownerId !== user?.uid) {
          const userDoc = await getUser(user?.uid || "");
          if (!userDoc?.isAdmin) {
            alert("Du har ikke tilgang til å redigere denne annonsen.");
            navigate(`/listing/${id}`);
            return;
          }
          setIsAdmin(true);
        }
        setTitle(data.title);
        setDescription(data.description);
        setPrice(data.price);
        setLocation(data.location);
        setImageUrl(data.imageUrl || "");
        setTags(data.tags ?? []); 
      }
    };
    fetchRental();
  }, [id, user, navigate]);

  const handleTagChange = (tag: string) => {
    setTags([tag]); // Tillater kun én valgt tag om gangen
  };
  

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return alert("Du må være logget inn!");
    if (!rental) return alert("Annonseinformasjon mangler!");

    const updatedRental = {
      title,
      description,
      price,
      location,
      imageUrl,
      tags, 
      ownerId: rental.ownerId,
    };

    setLoading(true);
    try {
      if (id) {
        await updateRental(id, updatedRental);
        navigate(`/listing/${id}`);
      } else {
        alert("Annonse-ID mangler.");
      }
    } catch (error) {
      alert("Kunne ikke oppdatere annonsen");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!user) return alert("Du må være logget inn!");
    if (!id) return alert("Annonse-ID mangler.");
    const confirmDelete = window.confirm("Er du sikker på at du vil slette annonsen?");
    if (!confirmDelete) return;

    setLoading(true);
    try {
      await deleteRental(id);
      navigate("/");
    } catch (error) {
      alert("Kunne ikke slette annonsen");
    }
    setLoading(false);
  };

  return (
    <div className="add-rental">
      <form onSubmit={handleSubmit}>
        <h2>Rediger annonse</h2>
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
          onChange={(e) => setPrice(Number(e.target.value))}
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
          placeholder="Bilde-URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
        <div>
          <h3>Velg tags:</h3>
          <div className="checkbox-group">
            {availableTags.map(tag => (
              <label key={tag} className="checkbox-label">
                <input
                  type="checkbox"
                  value={tag}
                  checked={tags.includes(tag)}
                  onChange={() => handleTagChange(tag)}
                />
                <span>{tag}</span> {/* Sørger for at teksten er riktig justert */}
              </label>
            ))}
          </div>
          <p>Valgte tags: {tags.join(", ")}</p>
        </div>
  
        {imageUrl && <img src={imageUrl} alt="Preview" className="image-preview" />}
        <button type="submit" disabled={loading}>
          {loading ? "Oppdaterer..." : "Oppdater annonse"}
        </button>
        <button type="button" onClick={handleDelete} disabled={loading} className="delete-btn">
          {loading ? "Sletter..." : "Slett annonse"}
        </button>
      </form>
    </div>
  );
};

export default EditRental;