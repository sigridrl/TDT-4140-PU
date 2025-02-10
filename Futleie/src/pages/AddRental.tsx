import { useState } from "react";
import { addRental } from "../services/rentalService";
import { auth } from "../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";

const AddRental = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth); // Get logged-in user

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert("You must be logged in to add a rental!");

    const newRental = {
      title,
      description,
      price,
      location,
      imageUrl,
      ownerId: user.uid, // Assign rental to the logged-in user
    };

    setLoading(true);
    try {
      const id = await addRental(newRental);
      alert(`Rental added successfully! ID: ${id}`);
      setTitle("");
      setDescription("");
      setPrice(0);
      setLocation("");
      setImageUrl("");
    } catch (error) {
      alert("Failed to add rental");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Rental</h2>
      <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      <input type="number" placeholder="Price" value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
      <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
      <input type="text" placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
      <button type="submit" disabled={loading}>{loading ? "Adding..." : "Add Rental"}</button>
    </form>
  );
};

export default AddRental;
