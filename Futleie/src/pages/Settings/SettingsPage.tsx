import { useState, useEffect } from 'react';
import './SettingsPage.css';  // Importer CSS-filen
import SettingsSidebar from './SettingsSidebar';
import Username from './Username';
import DeleteUser from './DeleteUser';
import Name from './Name';
import Address from './Address';
import PhoneNumber from './PhoneNumber';
import Bio from './Bio';
import ManageUsers from './ManageUsers'; // Import the ManageUsers component
import { auth, db } from "../../services/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";

const SettingsPage: React.FC = () => {
    const [selectedSetting, setSelectSetting] = useState("Username");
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
        <div className="settings-page">
            <div className='settings-content-container'>
                <SettingsSidebar onSelect={setSelectSetting} />
                <div className="settings-content">
                    {selectedSetting === "Username" && <Username />}
                    {selectedSetting === "Name" && <Name />}
                    {selectedSetting === "Address" && <Address />}
                    {selectedSetting === "PhoneNumber" && <PhoneNumber />}
                    {selectedSetting === "Bio" && <Bio />}
                    {selectedSetting === "DeleteUser" && <DeleteUser />}
                    {isAdmin && selectedSetting === "ManageUsers" && <ManageUsers />}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;