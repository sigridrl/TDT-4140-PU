import './SettingsSidebar.css';


interface ChangePage {
    onSelect: (section: string) => void;
}

const SettingsSidebar: React.FC<ChangePage> = ({ onSelect }) => {
    return (
        <div className="sidebar-container">
            <div className="sidebar">
                <h1 className="sidebar-title">Innstillinger</h1>
                <ul className="sidebar-menu">
                    <li className="sidebar-item" onClick={() => onSelect("Username")}>Brukernavn</li>
                    <li className="sidebar-item" onClick={() => onSelect("Name")}>For- og etternavn</li>
                    <li className="sidebar-item" onClick={() => onSelect("Adress")}>Adresse</li>
                    <li className="sidebar-item" onClick={() => onSelect("telephone")}>Telefonnummer</li>
                    <li className="sidebar-item" onClick={() => onSelect("password")}>Passord</li>
                    <li className="sidebar-item" onClick={() => onSelect("bio")}>Bio</li>
                    <li className="sidebar-item" onClick={() => onSelect("DeleteUser")}>Slett min bruker</li>
                </ul>
            </div>
        </div>
    );
};

export default SettingsSidebar;