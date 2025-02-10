
import './SettingsPage.css';  // Importer CSS-filen

const SettingsPage = () => {
    return (
        <div className='"sidebar container"'>
            <div className="sidebar">
                <h2 className="sidebar-title">Innstillinger</h2>
                <ul className="sidebar-menu">
                    <li className="sidebar-item">Brukernavn</li>
                    <li className="sidebar-item">For- og etternavn</li>
                    <li className="sidebar-item">Passord</li>
                    <li className="sidebar-item">Bio</li>
                    <li className="sidebar-item">Slett min bruker</li>
                </ul>
            </div>
        </div>
    );
};

export default SettingsPage;