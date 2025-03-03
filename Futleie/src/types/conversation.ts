export type Conversation = {
    id: string;
    participants: string[];
    lastMessage?: string;
    lastMessageTimestamp?: Date;
    rentalID?: string;
};
