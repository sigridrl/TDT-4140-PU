import { useState, useEffect } from "react";
import { auth, signInWithGoogle, logOut } from "../services/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

const Login = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div>
      {user ? (
        <div>
          <p>Welcome, {user.displayName}</p>
          <img src={user.photoURL || ""} alt="Profile" width={50} height={50} />
          <button onClick={logOut}>Logg ut</button>
        </div>
      ) : (
        <button onClick={signInWithGoogle}>Logg inn med Google</button>
      )}
    </div>
  );
};

export default Login;
