import { useState, useEffect } from "react";
import { auth, signInWithGoogle, logOut } from "../services/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import "./Login.css";

const Login = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Velkommen til Futleie!</h1>
        <p>
          Futleie er en plattform hvor du enkelt kan leie ut dine egne gjenstander eller finne ting du ønsker å leie fra andre.
        </p>
        {user ? (
          <div className="user-info">
            <p>Hei, {user.displayName}!</p>
            <img src={user.photoURL || ""} alt="Profilbilde" className="profile-image" />
            <button 
              onClick={logOut} 
              className="logout-button">
              Logg ut
            </button>
          </div>
        ) : (
          <button 
            onClick={signInWithGoogle} 
            className="login-button">
            Logg inn med Google
          </button>
        )}
      </div>
    </div>
  );
};

export default Login;
