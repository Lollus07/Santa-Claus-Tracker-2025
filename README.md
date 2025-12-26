# Santa Claus Tracker

**By Royal Realm**

Welcome to the **Santa Claus Tracker**, a festive web application that allows you to track Santa's journey, play holiday-themed games, chat with an Elf, and much more!

## Features

*   **Santa Tracker**: Visual countdown and tracking of Santa's journey on Christmas Eve (using Google Santa Tracker data).
*   **Festive Village**: An interactive village with animated buildings, day/night cycle, and weather effects.
*   **Games Arcade**: A collection of fun browser games including:
    *   *Snake*
    *   *Gift Catch*
    *   *Memory*
    *   *Whac-a-Grinch*
    *   *Santa 2048*
    *   *Simon Says (Christmas Lights)*
    *   *Ornament Sorter*
    *   *Gift Stacker*
    *   *Snowball Fight*
    *   *Forza 4 (Connect 4) - Online Multiplayer!*
*   **Elf Chat**: An AI-powered chat interface to talk with the Head Elf (requires Mistral API).
*   **Post Office**: Send letters to Santa and check for replies (requires Firebase).
*   **Multilingual Support**: Available in English, Italian, Spanish, French, German, and Chinese.

## Installation & Setup

To run this project, you need a basic web server (because of CORS policies for modules and JSON files). You also need to provide your own API keys.

### 1. Prerequisites
*   A code editor (VS Code, Sublime Text, etc.)
*   A local web server (e.g., `Live Server` extension for VS Code, Python `http.server`, or Node.js `http-server`).

### 2. Configuration (API Keys)

This project uses **Firebase** for the backend (Post Office, Multiplayer) and **Mistral AI** for the Elf Chat. You must replace the placeholder keys in the code with your own.

#### Firebase Setup
1.  Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  Add a Web App to your project.
3.  Copy the `firebaseConfig` object provided by Firebase.
4.  Enable **Firestore Database** in your Firebase project.
5.  **Important**: Update the code in the following files:
    *   `js/script.js` (Search for `const firebaseConfig`)
    *   `app/js/script.js` (Search for `const firebaseConfig`)
    *   `forza4/index.html` (Search for `const firebaseConfig`)

#### Mistral AI Setup (for Elf Chat)
1.  Obtain an API Key from [Mistral AI](https://console.mistral.ai/).
2.  Update the code in the following files:
    *   `js/script.js` (Search for `const MISTRAL_API_KEY`)
    *   `app/js/script.js` (Search for `const MISTRAL_API_KEY`)

### 3. Running the App
1.  Open the project folder in your terminal.
2.  Start a local server. For example, with Python:
    ```bash
    python3 -m http.server 8000
    ```
3.  Open your browser and navigate to `http://localhost:8000`.

## Credits

Developed by **Royal Realm**.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
