# InterviewIQ.AI 🤖

### AI-Powered Mock Interview Platform

InterviewIQ.AI is an AI-powered mock interview platform designed to help students and job seekers prepare for technical interviews, improve their communication skills, and track their interview performance.

The platform aims to provide an interactive interview preparation experience through AI-powered mock interviews, personalized feedback, and performance insights.

## ✨ Features

### 🔐 Authentication

- Google Sign-In integration using Firebase Authentication.
- User registration and login.
- MongoDB user management.
- JWT-based authentication.
- HTTP-only cookie-based session management.
- Logout functionality.

### 🤖 AI-Powered Mock Interviews

- Practice mock interviews in an interactive environment.
- AI-driven interview questions.
- Technical interview preparation.
- Personalized interview experience.

### 📊 Performance Tracking

- Track interview practice progress.
- Review interview performance.
- Identify areas for improvement.
- Gain insights into interview preparation.

_Note: AI interview generation, evaluation, and performance tracking should be marked as implemented only after their respective functionality is completed._

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Framer Motion / Motion
- React Icons

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Cookie Parser
- CORS

### Authentication

- Firebase Authentication
- Google OAuth Sign-In
- JWT

## 📁 Project Structure

```text
InterviewIQ/
│
├── client/
│   └── @latest/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── pages/
│       │   │   ├── Home.jsx
│       │   │   └── Auth.jsx
│       │   │
│       │   ├── components/
│       │   ├── utils/
│       │   │   └── firebase.js
│       │   │
│       │   ├── App.jsx
│       │   ├── main.jsx
│       │   └── index.css
│       │
│       ├── package.json
│       └── .env
│
├── server/
│   ├── config/
│   │   └── token.js
│   │
│   ├── controller/
│   │   └── auth.controller.js
│   │
│   ├── model/
│   │   └── user.model.js
│   │
│   ├── routes/
│   │
│   ├── middleware/
│   │
│   ├── index.js
│   ├── package.json
│   └── .env
│
└── README.md
```

_The structure above represents the current architecture discussed during development. Update it as additional modules are added._

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/InterviewIQ.git

cd InterviewIQ
```

### 2. Setup Frontend

```bash
cd client/@latest

npm install
```

Create a `.env` file inside `client/@latest`:

```env
VITE_SERVER_URL=http://localhost:8080
```

Add your Firebase configuration variables if your `firebase.js` uses environment variables.

Example:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 3. Setup Backend

Open another terminal:

```bash
cd server

npm install
```

Create a `.env` file inside the server directory:

```env
PORT=8080

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret
```

### 4. Configure Firebase

1. Visit the [Firebase Console](https://console.firebase.google.com/).
2. Create a Firebase project.
3. Navigate to Authentication.
4. Enable Google as a sign-in provider.
5. Register your web application.
6. Add your Firebase configuration to the frontend environment variables.
7. Add your development domain to the authorized domains.

### 5. Run the Application

Start the backend:

```bash
cd server

npm run dev
```

Start the frontend in another terminal:

```bash
cd client/@latest

npm run dev
```

Open the local development URL provided by Vite, usually:

```text
http://localhost:5173
```

## 🔑 Authentication Workflow

The authentication workflow is designed around Firebase and JWT.

1. User clicks the Continue with Google button.
2. Firebase opens the Google authentication popup.
3. The user authenticates using their Google account.
4. The frontend sends authentication information to the Express backend.
5. The backend checks whether the user already exists in MongoDB.
6. A new user is created if no existing account is found.
7. The backend generates a JWT.
8. The JWT is stored in an HTTP-only cookie.
9. The authenticated user can access protected application features.

**Security note:** The production implementation should send the Firebase ID token to the backend and verify it using Firebase Admin SDK. The backend should derive the trusted user identity from the verified token rather than trusting a client-submitted email.

## 🔌 API Endpoints

| Method | Endpoint           | Description           |
| ------ | ------------------ | --------------------- |
| POST   | `/api/auth/google` | Google authentication |
| POST   | `/api/auth/logout` | Logout user           |

Additional interview, dashboard, and user endpoints can be documented as those modules are implemented.

## 🔒 Environment Variables

Never commit `.env` files or expose private credentials.

Add the following to `.gitignore`:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
```

Keep example environment files free of actual credentials.

## 🚀 Future Improvements

- AI-generated technical interview questions.
- Real-time interview sessions.
- AI-based answer evaluation.
- Personalized feedback and improvement suggestions.
- Interview history and analytics dashboard.
- Resume-based interview preparation.
- Multiple interview categories and difficulty levels.
- Voice-based interview practice.
- Improved authentication and authorization.
- Production deployment.

## 🎯 Project Objective

The primary objective of InterviewIQ.AI is to make interview preparation more accessible, interactive, and effective by combining modern web technologies with artificial intelligence.

The platform is being developed as a full-stack application with a focus on practical interview preparation and personalized learning.

## 👨‍💻 Author

**Anish Kumar Patel**

- GitHub: [pokemon12-12](https://github.com/pokemon12-12)
- LinkedIn: [Anish Kumar](https://www.linkedin.com/in/anish-kumar-2822691ba/)

---

⭐ If you find this project interesting, consider giving it a star!

**Built with ❤️ using the MERN Stack and AI technologies.**
