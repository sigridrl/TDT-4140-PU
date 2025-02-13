import AnnonseCard from "./AnnonseCard";
import "./Homepage.css";
import "./profile.css";
import "./cardGrid.css";
import "../components/topBar.css";
import TopBarEffect from "../components/topBar"; // Eller riktig sti

const ProfilePage = () => {
  return (
    <div className="ProfilePage">
      <TopBarEffect>
        <div className=" topBarProfile">
          <h1 className="info">Velkommen til profilen din!</h1>{" "}
          {/* Dette blir vist i top baren */}
          <h2 className="bio">
            {" "}
            Her skal din bio være, men nå er det hardkodet inn!
          </h2>
        </div>
      </TopBarEffect>
      <div className="cardGrid">
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
        <AnnonseCard />
      </div>
    </div>
  );
};

export default ProfilePage;
