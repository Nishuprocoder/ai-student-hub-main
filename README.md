# 🚀 AI Student Hub

An AI-powered full-stack platform designed to help students with:

- 📄 Resume Generation  
- 📚 Smart Notes Generation  
- 💻 Code Generation  

Built using Generative AI to improve student productivity and learning efficiency.

---

## 🎯 Problem Statement

Students often struggle with:
- Creating professional resumes
- Generating structured study notes
- Writing correct and optimized code

---

## 💡 Solution

AI Student Hub provides an integrated platform that uses AI to:

- Generate **ATS-friendly resumes**
- Create **structured, exam-ready notes**
- Generate **clean, optimized code with explanations**

---

## ✨ Features

### 📄 Resume Generator
- Input: skills, education, experience  
- Output: professional resume content  

### 📚 Notes Generator
- Supports **topic-based input**
- Supports **PDF/text upload**
- Generates **structured notes with headings & key points**

### 💻 Code Generator
- Input: problem description  
- Supports multiple languages  
- Output includes:
  - Clean code  
  - Comments  
  - Explanation  
  - Time complexity  
  - Example usage  

---

## 🏗️ Project Structure


ai-student-hub/
├── client/ # React (Vite) + Tailwind frontend
│ ├── src/
│ │ ├── components/
│ │ ├── pages/ # Resume, Notes, Code
│ │ ├── services/
│ │ └── App.jsx
│
├── server/ # Node.js + Express backend
│ ├── routes/
│ │ ├── resume.js
│ │ ├── notes.js
│ │ └── code.js # Code generator route
│ ├── server.js
│
└── README.md


---

## ⚙️ Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Nishuprocoder/ai-student-hub.git
cd ai-student-hub
2. Backend Setup
cd server
npm install

Create .env file:

PORT=5000
OPENROUTER_API_KEY=your_api_key_here

Run backend:

npm run dev
3. Frontend Setup
cd client
npm install
npm run dev
4. Open the App

Frontend → http://localhost:5173

Backend → http://localhost:5000

🔌 API Endpoints
Method	Endpoint	Description
POST	/api/resume/generate	Generate resume
POST	/api/notes/generate	Generate structured notes
POST	/api/code/generate	Generate code with explanation
🧠 Tech Stack

Frontend: React, Vite, Tailwind CSS

Backend: Node.js, Express

AI: OpenRouter (GPT-3.5 Turbo)

🔐 Environment Variables
Variable	Description
OPENROUTER_API_KEY	API key for AI generation
🚀 Future Improvements

🔐 User authentication (login/signup)

📄 Download resume & notes as PDF

🧠 AI interview preparation module

📊 Dashboard for saved content

🌍 Multi-language support

🏆 Hackathon Value

Solves real student problems

Combines multiple AI tools in one platform

Scalable and extensible architecture

Clean UI + API integration

💥 Vision

To build a complete AI-powered student assistant that enhances learning, productivity, and career readiness.
