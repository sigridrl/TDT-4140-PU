import { Link } from "react-router-dom";

const FrontPage = () => {
  return (
    <div>
      <h1>Velkommen til futleie</h1>
      <nav>
        <Link to="/login">Login</Link> | <Link to="/register">Register</Link> | <Link to="/SettingsPage/SettingsPage">Settings</Link> 
      </nav>
    </div>
  );
};

export default FrontPage;
