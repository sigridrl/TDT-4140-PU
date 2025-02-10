import { useState } from "react";
import { updateRental } from "../services/rentalService";
import { Rental } from "../types/rental";
import { db } from "../services/firebase";

type Props = {
  rental: Rental;
  onSave: () => void;
};

const RentalForm = ({ rental, onSave }: Props) => {
  const [editData, setEditData] = useState<Rental>({ ...rental });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    await updateRental(db, editData);
    onSave(); // Oppdater UI etter lagring
  };

  return (
    <div>
      <h3>Rediger {rental.title}</h3>
      <input name="title" value={editData.title} onChange={handleChange} />
      <input name="pricePerDay" type="number" value={editData.pricePerDay} onChange={handleChange} />
      <button onClick={handleSave}>Lagre</button>
    </div>
  );
};

export default RentalForm;
