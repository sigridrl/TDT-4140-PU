import React from "react";
import { Conversation } from "../../types/conversation";
import './chat.css';

interface ChatSidebarProps {
    conversations: Conversation[];
    onSelectConversation: (conversation: Conversation) => void;
    selectedConversationId: string;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ conversations, onSelectConversation, selectedConversationId }) => {
    return (
        <div className="chat-sidebar">
            {conversations.map((conv) => (
                <div
                    key={conv.conversationId}
                    className={`chat-sidebar-item ${conv.conversationId === selectedConversationId ? "selected" : ""}`}
                    onClick={() => onSelectConversation(conv)}
                >
                    <div>
                        <p className="chat-sidebar-user">Samtale om rental: {conv.rentalID}</p>
                        <p className="chat-sidebar-preview">{conv.lastMessage}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChatSidebar;
