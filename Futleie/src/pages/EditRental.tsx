import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRental, updateRental, deleteRental } from "../services/rentalService";
import { auth } from "../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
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
  const navigate = useNavigate();
  const availableTags = ["Bygg & verktøy", "Sport & fritid", "Hjem & hage", "Film & foto", "Elektronikk", "Kjøretøy", "Fest" , "Annet"];

  useEffect(() => {
    const fetchRental = async () => {
      if (!id) return;
      const data = await getRental(id);
      if (data) {
        if (data.ownerId !== user?.uid) {
          alert("You are not authorized to edit this rental.");
          navigate(`/listing/${id}`);
          return;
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
    if (!user) return alert("You must be logged in to edit a rental!");

    const updatedRental = {
      title,
      description,
      price,
      location,
      imageUrl,
      tags, 
      ownerId: user.uid,
    };

    setLoading(true);
    try {
      if (id) {
        await updateRental(id, updatedRental);
      } else {
        alert("Rental ID is missing.");
      }
      navigate(`/listing/${id}`);
    } catch (error) {
      alert("Failed to update rental");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!user) return alert("You must be logged in to delete a rental!");
    if (!id) return alert("Rental ID is missing.");
    const confirmDelete = window.confirm("Are you sure you want to delete this rental?");
    if (!confirmDelete) return;

    setLoading(true);
    try {
      await deleteRental(id);
      navigate("/");
    } catch (error) {
      alert("Failed to delete rental");
    }
    setLoading(false);
  };

  return (
    <div className="add-rental">
      <form onSubmit={handleSubmit}>
        <h2>Rediger annonse</h2>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          min="0"
          required
        />
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Image URL"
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
          {loading ? "Updating..." : "Oppdater annonse"}
        </button>
        <button type="button" onClick={handleDelete} disabled={loading} className="delete-btn">
          {loading ? "Deleting..." : "Slett annonse"}
        </button>
      </form>
    </div>
  );
};

export default EditRental;