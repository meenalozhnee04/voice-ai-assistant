import json
import os
from datetime import datetime
from uuid import uuid4


CHAT_FILE = "app/data/chats.json"


def load_chats():
    if not os.path.exists(CHAT_FILE):
        return []

    with open(CHAT_FILE, "r", encoding="utf-8") as file:
        try:
            return json.load(file)
        except json.JSONDecodeError:
            return []


def save_chats(chats):
    with open(CHAT_FILE, "w", encoding="utf-8") as file:
        json.dump(chats, file, indent=4)


def create_chat():
    chats = load_chats()

    new_chat = {
        "id": str(uuid4()),
        "title": "New Chat",
        "created_at": datetime.now().isoformat(),
        "messages": []
    }

    chats.insert(0, new_chat)
    save_chats(chats)

    return new_chat


def get_all_chats():
    return load_chats()


def get_chat(chat_id: str):
    chats = load_chats()

    for chat in chats:
        if chat["id"] == chat_id:
            return chat

    return None


def add_message(chat_id: str, role: str, content: str):
    chats = load_chats()

    for chat in chats:
        if chat["id"] == chat_id:
            chat["messages"].append({
                "role": role,
                "content": content,
                "time": datetime.now().isoformat()
            })

            if chat["title"] == "New Chat" and role == "user":
                chat["title"] = content[:30]

            save_chats(chats)
            return chat

    return None

def delete_chat(chat_id: str):
    chats = load_chats()

    updated_chats = [
        chat for chat in chats
        if chat["id"] != chat_id
    ]

    save_chats(updated_chats)

    return {
        "success": True
    }