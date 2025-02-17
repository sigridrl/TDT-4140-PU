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
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return alert("You must be logged in to add a rental!");

    const newRental = {
      title,
      description,
      price: parseFloat(price),
      location,
      imageUrl,
      ownerId: user.uid,
    };

    setLoading(true);
    try {
      const id = await addRental(newRental);
      navigate(`/listing/${id}`);
    } catch (error) {
      alert("Failed to add rental");
    }
    setLoading(false);
  };

  return (
    <div className="add-rental">
      <form onSubmit={handleSubmit}>
        <h2>Add Listing</h2>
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
          onChange={(e) => setPrice(e.target.value)}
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
        {imageUrl && <img src={imageUrl} alt="Preview" className="image-preview" />}
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Rental"}
        </button>
      </form>
    </div>
  );
};

export default AddRental;
