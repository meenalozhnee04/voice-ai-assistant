from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import shutil

from app.services.llm_service import generate_response
from app.services.whisper_service import transcribe_audio
from app.services.tts_service import text_to_speech
from app.services.chat_store import (
    create_chat,
    get_all_chats,
    get_chat,
    add_message,
    delete_chat
)


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.mount(
    "/audio",
    StaticFiles(directory="audio"),
    name="audio"
)


class ChatRequest(BaseModel):
    chat_id: str
    message: str

class SpeakRequest(BaseModel):
    text: str


@app.get("/")
def home():
    return {
        "message": "Voice AI Assistant Running"
    }


@app.post("/new-chat")
def new_chat():
    return create_chat()


@app.get("/chats")
def chats():
    return get_all_chats()


@app.get("/chat/{chat_id}")
def single_chat(chat_id: str):
    return get_chat(chat_id)

@app.delete("/chat/{chat_id}")
def remove_chat(chat_id: str):
    return delete_chat(chat_id)


@app.post("/chat")
def chat(request: ChatRequest):

    current_chat = get_chat(request.chat_id)

    if not current_chat:
        return {
            "success": False,
            "message": "Chat not found"
        }

    history = []

    for msg in current_chat["messages"]:
        history.append({
            "role": msg["role"],
            "content": msg["content"]
        })

    ai_response = generate_response(
        request.message,
        history
    )

    add_message(
        request.chat_id,
        "user",
        request.message
    )

    add_message(
        request.chat_id,
        "assistant",
        ai_response
    )

    return {
        "success": True,
        "response": ai_response
    }


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...)
):

    audio_path = f"audio/{file.filename}"

    with open(audio_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    result = transcribe_audio(
        audio_path
    )

    return {
        "success": True,
        "text": result["text"]
    }


@app.post("/voice-chat")
async def voice_chat(
    chat_id: str,
    file: UploadFile = File(...)
):

    audio_path = f"audio/{file.filename}"

    with open(audio_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    result = transcribe_audio(
        audio_path
    )

    user_text = result["text"]

    current_chat = get_chat(chat_id)

    history = []

    for msg in current_chat["messages"]:
        history.append({
            "role": msg["role"],
            "content": msg["content"]
        })

    ai_response = generate_response(
        user_text,
        history
    )

    add_message(
        chat_id,
        "user",
        user_text
    )

    add_message(
        chat_id,
        "assistant",
        ai_response
    )

    text_to_speech(
        ai_response
    )

    return {
        "success": True,
        "transcribed_text": user_text,
        "response": ai_response,
        "audio_url":
        "http://127.0.0.1:8000/audio/response.wav"
    }

@app.post("/speak")
def speak(request: SpeakRequest):

    text_to_speech(
        request.text,
        "audio/response.wav"
    )

    return {
        "success": True,
        "audio_url": "/audio/response.wav"
    }