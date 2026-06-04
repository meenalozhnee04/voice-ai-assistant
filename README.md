# Voice AI Assistant

A full-stack AI-powered Voice Assistant built using React, FastAPI, Ollama, Browser Web Speech API, and Piper TTS.

The application allows users to interact with an AI assistant through text and voice. Voice input is converted to text using the browser's built-in speech recognition, AI responses are generated using Ollama, and responses can be spoken back using Piper Text-to-Speech.

---

## Features

* Text-based AI conversations
* Voice input using Browser Web Speech API
* AI response generation using Ollama
* Text-to-Speech using Piper TTS
* Multiple chat sessions
* Chat history management
* Chat deletion support
* Modern React-based user interface
* FastAPI backend services
* Local AI processing

---

## Technologies Used

### Frontend

* React
* Vite
* JavaScript
* Browser Web Speech API

### Backend

* FastAPI
* Python
* Ollama
* Piper TTS
* Faster Whisper (backend integration available)

### AI Model

* Qwen 2.5 (running through Ollama)

---

## System Architecture

User Voice

↓

Browser Web Speech API

↓

Transcribed Text

↓

FastAPI Backend

↓

Ollama (Qwen 2.5)

↓

AI Response

↓

Piper Text-to-Speech

↓

Audio Response

---

## Screenshots

### Home Screen

![Home Screen](screenshots/p4.png)

---

### Conversation

![Conversation](screenshots/p2.png)

---

### Chat History Sidebar

![Chat History Sidebar](screenshots/p3.png)

---

## Project Structure

VOICE-AI-ASSISTANT

├── backend

│   ├── app

│   │   ├── data

│   │   ├── models

│   │   └── services

│   ├── requirements.txt

│

├── frontend

│   ├── src

│   ├── public

│   ├── package.json

│   └── vite.config.js

│

├── screenshots

├── README.md

└── .gitignore

---

## Prerequisites

Install the following software before running the project:

* Python 3.12
* Node.js
* npm
* Ollama
* Piper TTS

---

## Clone Repository

```bash
git clone https://github.com/meenalozhnee04/voice-ai-assistant.git

cd voice-ai-assistant
```

---

## Backend Setup

Navigate to backend:

```bash
cd backend
```

Create virtual environment:

```bash
python -m venv venv
```

Activate virtual environment:

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

## Install Ollama Model

Pull the model:

```bash
ollama pull qwen2.5:0.5b
```

Start Ollama:

```bash
ollama serve
```

## Install Piper TTS

```bash
pip install piper-tts
```

---

## Included Assets

This repository includes the Piper voice model required for Text-to-Speech functionality.

```text
backend/app/models/tts/

├── en_US-lessac-medium.onnx
└── en_US-lessac-medium.onnx.json
```

These files are used by Piper TTS to generate audio responses. No additional voice model download is required after cloning the repository.

---

## Frontend Setup

Navigate to frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

---

## Run Backend

From backend directory:

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

---

## Run Frontend

From frontend directory:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint    | Description             |
| ------ | ----------- | ----------------------- |
| GET    | /           | Health Check            |
| POST   | /new-chat   | Create New Chat         |
| GET    | /chats      | List Chats              |
| GET    | /chat/{id}  | Get Chat                |
| DELETE | /chat/{id}  | Delete Chat             |
| POST   | /chat       | Send Text Message       |
| POST   | /transcribe | Speech-to-Text Endpoint |
| POST   | /voice-chat | Voice Chat Endpoint     |
| POST   | /speak      | Text-to-Speech          |

---

## Runtime Files

During execution, the application creates and uses temporary files such as:

backend/audio/response.wav
backend/audio/<uploaded-audio-file>

These files are generated automatically and should not be committed to GitHub.

---

## Notes

* Chat history is stored locally in a JSON file.
* Audio responses are generated using Piper TTS.
* The current frontend uses the Browser Web Speech API for voice recognition.
* Faster Whisper integration is available in the backend and can be connected to the frontend in future versions.

---

## Future Enhancements

* User Authentication
* Database Integration (PostgreSQL)
* Full Faster Whisper Frontend Integration
* Multiple AI Models
* Multi-language Support
* Cloud Deployment

---

## Author

Meenalozhnee R
