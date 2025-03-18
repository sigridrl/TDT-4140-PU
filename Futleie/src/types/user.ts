export interface User {
    uid: string;
    userName: string;
    firstName: string;
    lastName: string;
    streetName: string;
    streetNumber: string;
    postNumber: string;
    postLocation: string;
    phoneNumber: string;
    createdAt: Date;
    bio: string;
    isAdmin: boolean;
    recentSearches: string[];
    notifications: string[];
  }
