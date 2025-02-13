import megamind from "../assets/megamind.jpg";
import React, { useState } from "react";
import "./AnnonseCard.css";

const AnnonseCard = () => {
  const [tittel, setTittel] = useState(""); // Setter en tom streng som initial verdi
  const [isEditing, setIsEditing] = useState(true);
  const [descriptionIsShowing, setDescriptionIsShowing] = useState(true);

  const handleInputChange = (event: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setTittel(event.target.value); // Oppdaterer state med inputverdien
  };

  const toggleEditing = () => {
    setIsEditing(!isEditing); // Bytt mellom redigeringsmodus og visningsmodus
  };

  const toggleShowDescription = () => {
    setDescriptionIsShowing(!descriptionIsShowing);
  };

  return (
    <div className="card">
      <img className="card-profile-pic" src={megamind} alt="megamind" />

      {/* Hvis vi er i redigeringsmodus, vis input-feltet, ellers vis tittel */}
      {isEditing ? (
        <input
          type="text"
          value={tittel}
          onChange={handleInputChange}
          placeholder="Skriv inn tittel for annonsen"
          className="font-semibold"
        />
      ) : (
        <h2 className="tittel">{tittel || "Skriv inn tittel"}</h2>
      )}

      {descriptionIsShowing && (
        <div className="dropdown">
          <p className="paragraf">annonse lorem ipsum hei verden</p>
        </div>
      )}

      {/* Knapp for å veksle mellom redigeringsmodus */}
      <button onClick={toggleEditing} className="edit-button">
        {isEditing ? "Lagre" : "Rediger"}
      </button>
      <button onClick={toggleShowDescription} className="description-button">
        {descriptionIsShowing ? "Skjul beskrivelse" : "Vis beskrivelse"}
      </button>
    </div>
  );
};
export default AnnonseCard;

//import React, { useState } from "react";

// const AnnonseCard = ({ tittel, onSave, isEditing, setIsEditing }) => {
//   const handleInputChange = (event: { target: { value: any } }) => {
//     onSave(event.target.value);
//   };

//   return (
//     <div className="card">
//       <img className="card-profile-pic" src={megamind} alt="megamind" />

//       {/* Hvis vi er i redigeringsmodus, vis input-feltet, ellers vis tittel */}
//       {isEditing ? (
//         <input
//           type="text"
//           value={tittel}
//           onChange={handleInputChange}
//           placeholder="Skriv inn tittel for annonsen"
//           className="font-semibold"
//         />
//       ) : (
//         <h2 className="font-semibold">{tittel || "Skriv inn tittel"}</h2>
//       )}

//       <p>annonse lorem ipsum hei verden</p>

//       {/* Knapp for å veksle mellom redigeringsmodus */}
//       <button onClick={() => setIsEditing(!isEditing)} className="edit-button">
//         {isEditing ? "Lagre" : "Rediger"}
//       </button>
//     </div>
//   );
// };

// const App = () => {
//   const [annonser, setAnnonser] = useState([]); // Liste over annonser
//   const [nyAnnonse, setNyAnnonse] = useState(""); // Håndterer tittel for ny annonse
//   const [isEditing, setIsEditing] = useState(false); // Håndterer redigeringsmodus for ny annonse

//   const handleAddAnnonse = () => {
//     const newAnnonse = { tittel: nyAnnonse || "Uten tittel" }; // Lager en ny annonse med tittel
//     setAnnonser([...annonser, newAnnonse]); // Legger til den nye annonsen i listen
//     setNyAnnonse(""); // Resetter input-feltet for tittel
//   };

//   return (
//     <div>
//       <div>
//         <input
//           type="text"
//           value={nyAnnonse}
//           onChange={(e) => setNyAnnonse(e.target.value)}
//           placeholder="Skriv tittel på ny annonse"
//         />
//         <button onClick={handleAddAnnonse}>Lag ny annonse</button>
//       </div>

//       {/* Renderer alle annonser */}
//       {annonser.map((annonse, index) => (
//         <AnnonseCard
//           key={index}
//           tittel={annonse.tittel}
//           onSave={(newTittel: any) => {
//             // Oppdaterer tittelen til en annonse i listen
//             const updatedAnnonser = [...annonser];
//             updatedAnnonser[index].tittel = newTittel;
//             setAnnonser(updatedAnnonser);
//           }}
//           isEditing={isEditing}
//           setIsEditing={setIsEditing}
//         />
//       ))}
//     </div>
//   );
// };

// export default App;
