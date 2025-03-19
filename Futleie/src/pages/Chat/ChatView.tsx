import React, { useEffect, useState, useRef } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc } from "firebase/firestore";
import { db } from "../../services/firebase";
import { Conversation } from "../../types/conversation";
import { Message } from "../../types/message";
import './chat.css';

interface ChatViewProps {
    conversation: Conversation | null;
    userId: string;
    onFirstMessageSent: (conversation: Conversation) => void;
}

const ChatView: React.FC<ChatViewProps> = ({ conversation, userId, onFirstMessageSent }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [conversationId, setConversationId] = useState<string | null>(conversation?.conversationId || null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null); // Ref for scrolling

    useEffect(() => {
        if (!conversation) return;

        setConversationId(conversation.conversationId);
        setMessages([]); // Rens forrige meldinger før nye lastes

        if (conversation.conversationId !== "temp") {
            const messagesRef = collection(db, "conversations", conversation.conversationId, "messages");
            const q = query(messagesRef, orderBy("timestamp", "asc"));

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const fetchedMessages: Message[] = snapshot.docs.map((doc) => ({
                    messageId: doc.id,
                    sender: doc.data().sender || "Ukjent",
                    content: doc.data().content || "",
                    timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(),
                }));
                setMessages(fetchedMessages);
                scrollToBottom(); // Scroll automatisk ved ny melding
            });

            return () => unsubscribe();
        }
    }, [conversation]);

    // Funksjon for automatisk scrolling
    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    const handleSend = async () => {
        if (newMessage.trim() === "" || !conversation) return;

        let convId = conversationId;
        if (!convId || convId === "temp") {
            const newConvRef = await addDoc(collection(db, "conversations"), {
                rentalID: conversation.rentalID,
                participants: [userId],
                lastMessage: newMessage,
                lastUpdated: serverTimestamp(),
            });
            convId = newConvRef.id;
            setConversationId(convId);

            onFirstMessageSent({
                conversationId: convId,
                rentalID: conversation.rentalID,
                participants: [userId],
                lastMessage: newMessage,
                lastMessageTimestamp: new Date(),
            });
        }

        const messagesRef = collection(db, "conversations", convId, "messages");
        await addDoc(messagesRef, {
            sender: userId,
            content: newMessage,
            timestamp: serverTimestamp(),
        });

        const conversationRef = doc(db, "conversations", convId);
        await updateDoc(conversationRef, {
            lastMessage: newMessage,
            lastUpdated: serverTimestamp(),
        });

        setNewMessage("");
        scrollToBottom(); // Scroll ned etter sending
    };

    // Håndter Enter-tast for å sende melding
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault(); // Hindrer ny linje
            handleSend();
        }
    };

    if (!conversation) {
        return <div className="chat-content">Velg en samtale for å starte chatting.</div>;
    }

    return (
        <div className="chat-content">
            <div className="chat-messages">
                {messages.length === 0 ? (
                    <p className="chat-no-messages">Ingen meldinger ennå.</p>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.messageId} className={`chat-message ${msg.sender === userId ? 'sender' : 'receiver'}`}>
                            <p className="chat-message-text">{msg.content}</p>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} /> {/* Usynlig div for scrolling */}
            </div>

            <div className="chat-input-container">
                <textarea
                    className="chat-input"
                    placeholder="Skriv en melding..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown} // Lytter etter Enter
                    rows={2}
                />
                <button className="chat-send-button" onClick={handleSend}>
                    ➤
                </button>
            </div>
        </div>
    );
};

export default ChatView;
