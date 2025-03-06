import React, { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, getDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../../services/firebase";
import { Conversation } from "../../types/conversation";
import { Message } from "../../types/message";
import './chat.css';

interface ChatViewProps {
    conversation: Conversation | null;
    userId: string;
}

const ChatView: React.FC<ChatViewProps> = ({ conversation, userId }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [participantNames, setParticipantNames] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        if (!conversation) return;

        const messagesRef = collection(db, "conversations", conversation.conversationId, "messages");
        const q = query(messagesRef, orderBy("timestamp", "asc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedMessages: Message[] = snapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                    messageId: doc.id,
                    sender: data.sender || "Ukjent",
                    content: data.content || "",
                    timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
                };
            });
            setMessages(fetchedMessages);
        });

        const fetchParticipantNames = async () => {
            const names: { [key: string]: string } = {};
            const participants = conversation.participants.filter(id => id !== userId);

            for (const participantId of participants) {
                const userDoc = await getDoc(doc(db, "users", participantId));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    names[participantId] = `${userData.firstName || ""} ${userData.lastName || ""}`.trim() || "Ukjent bruker";
                } else {
                    names[participantId] = "Ukjent bruker";
                }
            }
            setParticipantNames(names);
        };

        fetchParticipantNames();

        return () => unsubscribe();
    }, [conversation, userId]);

    const handleSend = async () => {
        if (newMessage.trim() === "" || !conversation) return;

        const messagesRef = collection(db, "conversations", conversation.conversationId, "messages");

        // Legg til den originale meldingen uten truncation
        await addDoc(messagesRef, {
            sender: userId,
            content: newMessage,
            timestamp: serverTimestamp(),
        });

        // Oppdater conversation med lastMessage (uten truncation)
        const conversationRef = doc(db, "conversations", conversation.conversationId);
        await updateDoc(conversationRef, {
            lastMessage: newMessage,  // Her er ikke truncation brukt
            lastUpdated: serverTimestamp(),
        });

        setNewMessage("");
    };

    // Funksjon for å kutte meldingen til 20 tegn for visning i samtaleoversikten (sadebaren)

    if (!conversation) {
        return <div className="chat-content">Velg en samtale for å starte chatting.</div>;
    }

    return (
        <div className="chat-content">
            <div className="chat-messages">
                {messages.map((msg) => {
                    const isSender = msg.sender === userId;
                    const senderName = isSender ? "Deg" : participantNames[msg.sender] || msg.sender;

                    return (
                        <div key={msg.messageId} className={`chat-message ${isSender ? 'sender' : 'receiver'}`}>
                            <p className="chat-message-sender">{senderName}</p>
                            <p className="chat-message-text">
                                {msg.content} {/* Her er ikke truncation brukt, vis den hele meldingen */}
                            </p>
                            <p className="chat-message-time">
                                {msg.timestamp ? new Date(msg.timestamp).toLocaleString() : "Sender..."}
                            </p>
                        </div>
                    );
                })}
            </div>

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
    );
};

export default ChatView;
