import { useState } from "react";
import { updateRental } from "../services/rentalService";
import { Rental } from "../types/rental";

type Props = {
  rental: Rental;
  onSave: () => void;
};

const RentalForm = ({ rental, onSave }: Props) => {
  const [editData, setEditData] = useState<Partial<Rental>>({ ...rental });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!rental.id) {
      console.error("Rental ID is missing");
      return;
    }

    await updateRental(rental.id, editData);
    onSave(); // Oppdater UI etter lagring
  };

  return (
    <div>
      <h3>Rediger {rental.title}</h3>
      <input name="title" value={editData.title || ""} onChange={handleChange} />
      <input
        name="pricePerDay"
        type="number"
        value={editData.price || ""}
        onChange={handleChange}
      />
      <button onClick={handleSave}>Lagre</button>
    </div>
  );
};

export default RentalForm;
