import { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../services/firebase";
import { Image as ImageIcon } from "lucide-react"; // Lucide ikon for fallback
import "./Chat.css"; // Importerer CSS

const Chat = () => {
  const [user] = useAuthState(auth);
  const [filter, setFilter] = useState("Alle");

  // 📌 Her skal du hente faktiske meldinger fra en database
  const [messages, setMessages] = useState([
    { id: 1, sender: "Bruker", text: "Er de raske?", time: "11:45", category: "Leie", image: "" },
    { id: 2, sender: "Bruker", text: "Fine sko!", time: "11:46", category: "Utleie", image: "" },
    { id: 3, sender: "Bruker", text: "Kan jeg hente i dag?", time: "12:10", category: "Leie", image: "" },
    { id: 4, sender: "Bruker", text: "Er den fortsatt tilgjengelig?", time: "13:05", category: "Utleie", image: "" },
  ]);

  const [newMessage, setNewMessage] = useState("");

  // 📌 Hvis du kobler til en database, bruk `useEffect` for å hente meldinger
  useEffect(() => {
    // Eksempel: Hent meldinger fra Firebase eller annen database her
    // fetchMessages().then(data => setMessages(data));
  }, []);

  // 📌 Her skal du sende meldinger til databasen
  const handleSend = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: messages.length + 1, 
        sender: user?.displayName || "Du", // Hent faktisk brukernavn fra autentisering
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), // Bruk faktisk tid
        category: "Leie", // 📌 Endre hvis du henter fra database
        image: "", // 📌 Legg til bilde-URL fra database hvis tilgjengelig
      };

      setMessages([...messages, newMsg]);
      setNewMessage("");

      // 📌 Send meldingen til databasen her
      // sendMessageToDatabase(newMsg);
    }
  };

  // 📌 Filtrer meldinger basert på kategori
  const filteredMessages = filter === "Alle" ? messages : messages.filter((msg) => msg.category === filter);

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <h2>Chat</h2>
      </div>

      {/* Filter-knapper */}
      <div className="chat-filter">
        {["Alle", "Utleie", "Leie"].map((category) => (
          <button
            key={category}
            className={`chat-filter-button ${filter === category ? "active" : ""}`}
            onClick={() => setFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Chat-layout (Sidebar + Meldingsfelt) */}
      <div className="chat-body">
        <div className="chat-sidebar">
          {filteredMessages.map((msg) => (
            <div key={msg.id} className="chat-sidebar-item">
              {msg.image ? (
                <img src={msg.image} alt="item" className="chat-sidebar-image" />
              ) : (
                <ImageIcon className="chat-sidebar-icon" />
              )}
              <div>
                <p className="chat-sidebar-user">{msg.sender}</p>
                <p className="chat-sidebar-preview">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Hoved-chatvinduet */}
        <div className="chat-content">
          <div className="chat-messages">
            {filteredMessages.map((msg) => (
              <div key={msg.id} className="chat-message">
                {msg.image ? (
                  <img src={msg.image} alt="item" className="chat-message-image" />
                ) : (
                  <ImageIcon className="chat-message-icon" />
                )}
                <div>
                  <p className="chat-message-sender">{msg.sender}</p>
                  <p className="chat-message-text">{msg.text}</p>
                  <p className="chat-message-time">{msg.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Inputfelt for melding (kun under chat) */}
          <div className="chat-input-container">
            <input
              type="text"
              className="chat-input"
              placeholder="Skriv en melding..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button className="chat-send-button" onClick={handleSend}>
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
