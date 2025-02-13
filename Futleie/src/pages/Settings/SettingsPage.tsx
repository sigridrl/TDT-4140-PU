import { useState } from 'react';
import './SettingsPage.css';  // Importer CSS-filen
import SettingsSidebar from './SettingsSidebar';
import Username from './Username';
import DeleteUser from './DeleteUser';
import Name from './Name';
import Address from './Address';
import PhoneNumber from './PhoneNumber';



const SettingsPage: React.FC = () => {
    const [selectedSetting, setSelectSetting] = useState("Username");

    console.log("Selected setting:", selectedSetting);

    return (
        <div className="settings-page">
            <div className='settings-content-container'>
                <SettingsSidebar onSelect={setSelectSetting} />
                <div className="settings-content">
                    {selectedSetting === "Username" && <Username />}
                    {selectedSetting === "Name" && <Name />}
                    {selectedSetting === "Address" && <Address />}
                    {selectedSetting === "PhoneNumber" && <PhoneNumber />}
                    {selectedSetting === "DeleteUser" && <DeleteUser />}
                    {selectedSetting === "bio" && <p>Bio</p>}
                    {selectedSetting === "DeleteUser" && <DeleteUser/>}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;