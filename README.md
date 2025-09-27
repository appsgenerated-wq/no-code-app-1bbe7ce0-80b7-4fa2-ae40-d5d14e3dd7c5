# FlavorFleet - Food Ordering App

This is a complete food ordering application built with React and powered by a Manifest backend. It allows users to browse restaurants, view menus, and place orders. Restaurant owners can manage their own restaurant profile and menu items.

## Tech Stack

- **Frontend**: React (with Vite)
- **Backend**: Manifest (declarative backend-as-a-service)
- **Styling**: Tailwind CSS
- **SDK**: `@mnfst/sdk` for all frontend-backend communication

## Features

- User Authentication (Signup & Login for customers and owners)
- Publicly browsable list of restaurants and their menus.
- Role-based access control (Customers vs. Restaurant Owners).
- Restaurant owners can create, update, and delete their own menu items.
- Image uploads for restaurant and menu item photos.
- Automatic Admin Panel for data management.

## Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run the development server**:
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

3.  **Access the Admin Panel**:
    The backend and admin panel are hosted by the Manifest platform. You can access it via the link in the app's header.
    - **Default Admin Credentials**:
    - **Email**: `admin@manifest.build`
    - **Password**: `admin`
