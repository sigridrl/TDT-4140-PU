import AnnonseCard from "./AnnonseCard";
import "./Homepage.css";
import "./profile.css";
import "./cardGrid.css";
import "../components/topBar.css";
import TopBarEffect from "../components/topBar"; // Eller riktig sti
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [annonseCards, setAnnonseCards] = useState<JSX.Element[]>([]); // State for annonsekortene

  // Funksjon for å legge til et nytt annonsekort
  const handleAddAnnonseCard = () => {
    setAnnonseCards([
      ...annonseCards,
      <AnnonseCard key={annonseCards.length} />,
    ]);
  };

  // Funksjon for å fjerne det siste annonsekortet
  const handleRemoveAnnonseCard = () => {
    setAnnonseCards(annonseCards.slice(0, -1));
  };

  // Funksjon for å håndtere "Rediger bio" klikk
  const handleEditBioClicked = () => {
    navigate("/bio");
  };
  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className=" topBarProfile">
          <h1 className="info">Velkommen til profilen din!</h1>{" "}
          {/* Dette blir vist i top baren */}
          <div className="h2-container">
            <h2 className="bio">
              {" "}
              Her skal din bio være, men nå er det hardkodet inn! Lorem, ipsum
              dolor sit amet consectetur adipisicing elit. Ad dolore labore vero
              veritatis repellendus ullam provident, inventore fuga quia
              architecto alias laborum doloremque magni soluta? Commodi placeat
              dicta expedita atque?
            </h2>
            <button onClick={handleEditBioClicked}>Rediger bio</button>
          </div>
        </div>
      </TopBarEffect>
      {/* Knappene for å legge til eller fjerne annonsekort */}
      <div>
        <button onClick={handleAddAnnonseCard}>Legg til annonse</button>
        <button onClick={handleRemoveAnnonseCard}>Fjern siste annonse</button>
      </div>

      <div className="cardGrid">
        {/* Dynamisk visning av annonsekortene */}
        {annonseCards}
      </div>
    </div>
  );
};

export default ProfilePage;
