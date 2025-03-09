import React, { useEffect, useState } from "react";
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";
import './SettingsSidebar.css';


interface ChangePage {
    onSelect: (section: string) => void;
}

const SettingsSidebar: React.FC<ChangePage> = ({ onSelect }) => {
    const [user] = useAuthState(auth);
    const [isAdmin, setIsAdmin] = useState<boolean>(false);

    useEffect(() => {
        const fetchUserData = async () => {
            if (user) {
                const userRef = doc(db, "users", user.uid);
                const userDoc = await getDoc(userRef);
                if (userDoc.exists()) {
                    setIsAdmin(userDoc.data().isAdmin || false);
                }
            }
        };

        fetchUserData();
    }, [user]);

    return (
        <div className="sidebar-container">
            <div className="sidebar">
                <h1 className="sidebar-title">Innstillinger</h1>
                <ul className="sidebar-menu">
                    <li className="sidebar-item" onClick={() => onSelect("Username")}>Brukernavn</li>
                    <li className="sidebar-item" onClick={() => onSelect("Name")}>For- og etternavn</li>
                    <li className="sidebar-item" onClick={() => onSelect("Address")}>Adresse</li>
                    <li className="sidebar-item" onClick={() => onSelect("PhoneNumber")}>Telefonnummer</li>
                    <li className="sidebar-item" onClick={() => onSelect("Bio")}>Biografi</li>
                    <li className="sidebar-item" onClick={() => onSelect("DeleteUser")}>Slett min bruker</li>
                    {isAdmin && <li className="sidebar-item" onClick={() => onSelect("ManageUsers")}>Administrer brukere</li>}
                </ul>
            </div>
        </div>
    );
};

export default SettingsSidebar;