import AnnonseCard from "./AnnonseCard";
import "./Homepage.css";
import "./profile.css";

const ProfilePage = () => {
  return (
    <div className="ProfilePage">
      <div className="listings-grid grid-size">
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
