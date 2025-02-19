# Group 62 repository: Futleie

## Overview
This project is a simple shopping list app, in the course **TDT4140** at NTNU. The application will allow the users to view rentals as well as post listings themselves.

The project leverages:

 - **Firebase** with **Typescript** for the backend and database.
 - **React** with **TypeScript** for the frontend, providing a responsive user interface.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Requirements](#requirements)
- [Setup and Installation](#setup-and-installation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Authors](#authors)

## Features

- Log in with google
- Add personal information to your profile
- View available rentals
- Create new listings
- View own profile with own rentals
- Update personal information in settings
- Search for rentals in search field
- Click in rentals to view or edit
  
## Requirements

### While running locally:
- **Node.js** (18 or later)

## Setup and Installation

Follow these steps to set up and run the project on your local machine.

1. **Clone the repository:**

   ```bash
   git clone https://gitlab.stud.idi.ntnu.no/tdt4140-2025/futleie/gruppe-62/futleie.git
   
   ```

### Running Locally

2. **Run the application:**

   ```bash
   cd Futleie
   npm run dev
   ```

3. **View the program**
Ctrl + click the link, or go to http://localhost:3000/

## Testing
To test that the code compiles, simply run the below.

### Backend:
```bash
cd Futleie
npm run build
```

## Project Structure
This graph shows the current project structure. The folder "futleie" is the main project directory.

```bash 
.
├── .gitlab-ci.yml
├── .gitlab
│   ├── issue_templates
│   │   └── Default.md
│   └── merge_request_templates
│       └── Default.md
├── Futleie
│   ├── .gitignore
│   ├── README.md
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── src
│   │   ├── App.css
│   │   ├── App.tsx
│   │   ├── assets
│   │   │   └── futleie.jpg
│   │   ├── components
│   │   │   ├── Navbar.css
│   │   │   ├── Navbar.tsx
│   │   │   ├── RentalList.tsx
│   │   │   └── topBar.css
│   │   │   └── topBar.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   ├── pages
│   │   │   ├── AddRental.css
│   │   │   ├── AddRental.tsx
│   │   │   ├── EditRental.tsx
│   │   │   ├── FirstLogin.css
│   │   │   ├── FirstLogin.tsx
│   │   │   ├── FrontPage.tsx
│   │   │   ├── Homepage.css
│   │   │   ├── Homepage.tsx
│   │   │   ├── Login.css
│   │   │   ├── Login.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── RentalCard.css
│   │   │   ├── RentalCard.tsx
│   │   │   ├── RentalPage.css
│   │   │   ├── RentalPage.tsx
│   │   │   ├── SearchPage.tsx
│   │   │   └── Settings
│   │   │       ├── Address.css
│   │   │       ├── Address.tsx
│   │   │       ├── Bio.css
│   │   │       ├── Bio.tsx
│   │   │       ├── DeleteUser.css
│   │   │       ├── DeleteUser.tsx
│   │   │       ├── Name.css
│   │   │       ├── Name.tsx
│   │   │       ├── PhoneNumber.css
│   │   │       ├── PhoneNumber.tsx
│   │   │       ├── SettingsPage.css
│   │   │       ├── SettingsPage.tsx
│   │   │       ├── SettingsSidebar.css
│   │   │       ├── SettingsSidebar.tsx
│   │   │       ├── Username.css
│   │   │       └── Username.tsx
│   │   ├── cardGrid.css
│   │   └── profile.css
│   │   ├── services
│   │   │   ├── authService.ts
│   │   │   ├── firebase.ts
│   │   │   ├── rentalService.ts
│   │   │   └── userService.ts
│   │   ├── types
│   │   │   ├── rental.ts
│   │   │   └── user.ts
│   │   ├── vite-env.d.ts
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
└── README.md

```
## Authors:

- **Guro Øyehaug**
- **Jesper Engvik Skovdahl**
- **Lotta Helen Heed Jensen**
- **Peder Wasserfall Lillelien**
- **Sigrid Rabben Ludvigsen**
- **Torstein Stormo Vik**
