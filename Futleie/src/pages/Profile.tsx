import AnnonseCard from "./AnnonseCard";
import "./Homepage.css";
import "./profile.css";
import "./cardGrid.css";
import "../components/topBar.css";
import TopBarEffect from "../components/topBar"; // Eller riktig sti
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../services/firebase";
import { doc, getDoc } from "firebase/firestore";

const ProfilePage: React.FC = () => {
  const [user] = useAuthState(auth);
  const [bio, setBio] = useState<string>("");
  const navigate = useNavigate();
  const [annonseCards, setAnnonseCards] = useState<JSX.Element[]>([]); // State for annonsekortene

  // Funksjon for å legge til et nytt annonsekort
  const handleAddAnnonseCard = () => {
    setAnnonseCards([
      ...annonseCards,
      <AnnonseCard key={annonseCards.length} />,
    ]);
  };

  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        const userRef = doc(db, "users", user.uid);
        try {
          const userSnapshot = await getDoc(userRef);
          if (userSnapshot.exists()) {
            const userData = userSnapshot.data();
            setBio(
              userData.bio || "Gå til innstillinger for å legge inn din Bio"
            );
          } else {
            const defaultBio =
              "Dette er ikke en bruker og dette er en generisk bio";
            setBio(defaultBio);
          }
        } catch (error) {
          console.error("Feil ved henting fra Firestore", error);
        }
      };
      fetchUserData();
    }
  }, [user]);

  // Funksjon for å fjerne det siste annonsekortet
  const handleRemoveAnnonseCard = () => {
    setAnnonseCards(annonseCards.slice(0, -1));
  };

  // Funksjon for å håndtere "Rediger bio" klikk
  const handleEditBioClicked = () => {
    navigate("/settings");
  };
  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className=" topBarProfile">
          <h1 className="info">Velkommen til profilen din!</h1>{" "}
          {/* Dette blir vist i top baren */}
          <div className="h2-container">
            <h2 className="bio"> {bio}</h2>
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
