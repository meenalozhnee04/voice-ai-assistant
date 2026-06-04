import { useEffect, useRef, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [hoveredChatId, setHoveredChatId] = useState("");
  const [menuChatId, setMenuChatId] = useState("");

  const mediaRecorderRef = useRef(null);
  const chatEndRef = useRef(null);
  const typingIntervalRef = useRef(null);

  const [isVoiceMessage, setIsVoiceMessage] = useState(false);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadChats = async () => {
    const response = await fetch(`${API_URL}/chats`);
    const data = await response.json();
    setChats(data);

    const chatsWithMessages = data.filter(
      (chat) => chat.messages && chat.messages.length > 0
    );

    if (chatsWithMessages.length > 0 && !activeChatId) {
      selectChat(chatsWithMessages[0].id);
    }
  };

  const refreshChatsOnly = async () => {
    const response = await fetch(`${API_URL}/chats`);
    const data = await response.json();
    setChats(data);
  };

  const createNewChat = async () => {
    const response = await fetch(`${API_URL}/new-chat`, {
      method: "POST"
    });

    const data = await response.json();

    setActiveChatId(data.id);
    setMessages([]);
    setInputText("");
    setStatus("Ready");
    setMenuChatId("");

    await refreshChatsOnly();
  };

  const selectChat = async (chatId) => {
    const response = await fetch(`${API_URL}/chat/${chatId}`);
    const data = await response.json();

    setActiveChatId(data.id);
    setMessages(data.messages || []);
    setInputText("");
    setStatus("Ready");
    setMenuChatId("");
  };

  const deleteSelectedChat = async (chatId) => {
    await fetch(`${API_URL}/chat/${chatId}`, {
      method: "DELETE"
    });

    if (chatId === activeChatId) {
      setActiveChatId("");
      setMessages([]);
      setInputText("");
    }

    setMenuChatId("");
    setHoveredChatId("");
    await refreshChatsOnly();
  };

  const speakAndTypeAnswer = async (answerText) => {
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "" }
    ]);

    setStatus("Preparing voice...");

    const speechResponse = await fetch(`${API_URL}/speak`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: answerText
      })
    });

    const speechData = await speechResponse.json();

    const audio = new Audio(
      `${API_URL}${speechData.audio_url}?t=${Date.now()}`
    );

    audio.onplay = () => {
      setStatus("Speaking...");

      let index = 0;

      typingIntervalRef.current = setInterval(() => {
        index++;

        setMessages((prev) => {
          const updatedMessages = [...prev];

          updatedMessages[updatedMessages.length - 1] = {
            role: "assistant",
            content: answerText.slice(0, index)
          };

          return updatedMessages;
        });

        if (index >= answerText.length) {
          clearInterval(typingIntervalRef.current);
        }
      }, 35);
    };

    audio.onended = async () => {
      clearInterval(typingIntervalRef.current);

      setMessages((prev) => {
        const updatedMessages = [...prev];

        updatedMessages[updatedMessages.length - 1] = {
          role: "assistant",
          content: answerText
        };

        return updatedMessages;
      });

      await refreshChatsOnly();
      setStatus("Ready");
    };

    audio.play();
  };

  const sendTextMessage = async () => {
    if (!inputText.trim()) return;

    let chatId = activeChatId;

    if (!chatId) {
      const response = await fetch(`${API_URL}/new-chat`, {
        method: "POST"
      });

      const data = await response.json();
      chatId = data.id;
      setActiveChatId(data.id);
    }

    const userMessage = inputText.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage }
    ]);

    setInputText("");
    setStatus("Thinking...");

    const response = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: chatId,
        message: userMessage
      })
    });

    const data = await response.json();

    if (isVoiceMessage) {
      await speakAndTypeAnswer(data.response);
      setIsVoiceMessage(false);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response
        }
      ]);

      await refreshChatsOnly();
      setStatus("Ready");
    }
      };

  const startRecording = async () => {
    setStatus("Listening...");
    setRecording(true);
    setInputText("");
    setIsVoiceMessage(true);

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus("Speech recognition not supported");
      setRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setInputText(transcript);
    };

    recognition.start();

    mediaRecorderRef.current = {
      recognition
    };
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.recognition) {
      mediaRecorderRef.current.recognition.stop();
    }

    setRecording(false);
    setStatus("Edit text and send");
  };

  const visibleChats = chats.filter(
    (chat) => chat.messages && chat.messages.length > 0
  );

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <button style={styles.newChatButton} onClick={createNewChat}>
          + New Chat
        </button>

        <div style={styles.chatList}>
          {visibleChats.map((chat) => (
            <div
              key={chat.id}
              style={{
                ...styles.chatItemWrapper,
                background:
                  chat.id === activeChatId ? "#2f3142" : "transparent"
              }}
              onMouseEnter={() => setHoveredChatId(chat.id)}
              onMouseLeave={() => {
                setHoveredChatId("");
                setMenuChatId("");
              }}
            >
              <button
                onClick={() => selectChat(chat.id)}
                style={styles.chatTextButton}
              >
                <span style={styles.chatIcon}>▱</span>
                <span style={styles.chatTitle}>{chat.title}</span>
              </button>

              {hoveredChatId === chat.id && (
                <button
                  style={styles.dotsButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuChatId(menuChatId === chat.id ? "" : chat.id);
                  }}
                >
                  ⋯
                </button>
              )}

              {menuChatId === chat.id && (
                <div style={styles.deleteMenu}>
                  <button
                    style={styles.deleteButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSelectedChat(chat.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.title}>Voice AI Assistant</h2>
          <span style={styles.status}>{status}</span>
        </div>

        <div style={styles.messages}>
          {messages.length === 0 ? (
            <div style={styles.empty}>
              Start a new conversation using text or voice.
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  ...styles.messageRow,
                  justifyContent:
                    msg.role === "user" ? "flex-end" : "flex-start"
                }}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    background:
                      msg.role === "user" ? "#0d6efd" : "#2f3142"
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          <div ref={chatEndRef} />
        </div>

        <div style={styles.inputArea}>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type here or use mic..."
            style={styles.textarea}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendTextMessage();
              }
            }}
          />

          {!recording ? (
            <button style={styles.micButton} onClick={startRecording}>
              🎙
            </button>
          ) : (
            <button style={styles.stopButton} onClick={stopRecording}>
              Stop
            </button>
          )}

          <button style={styles.sendButton} onClick={sendTextMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    background: "#111827",
    color: "white",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box"
  },
  sidebar: {
    width: "270px",
    minWidth: "270px",
    height: "100vh",
    background: "#111315",
    padding: "15px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRight: "1px solid #333846"
  },
  newChatButton: {
    padding: "18px",
    borderRadius: "8px",
    border: "1px solid #555",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    fontSize: "16px",
    marginBottom: "15px"
  },
  chatList: {
    overflowY: "auto",
    overflowX: "hidden",
    flex: 1,
    minHeight: 0
  },
  chatItemWrapper: {
    position: "relative",
    borderRadius: "8px",
    marginBottom: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between"
  },
  chatTextButton: {
    flex: 1,
    padding: "13px",
    border: "none",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderRadius: "8px",
    minWidth: 0
  },
  dotsButton: {
    width: "35px",
    height: "35px",
    border: "none",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    fontSize: "22px",
    borderRadius: "6px",
    marginRight: "6px"
  },
  deleteMenu: {
    position: "absolute",
    right: "10px",
    top: "42px",
    background: "#202123",
    border: "1px solid #444",
    borderRadius: "8px",
    padding: "5px",
    zIndex: 1000
  },
  deleteButton: {
    border: "none",
    background: "transparent",
    color: "#ff5c5c",
    cursor: "pointer",
    padding: "10px 16px",
    borderRadius: "6px",
    fontSize: "14px"
  },
  chatIcon: {
    fontSize: "16px",
    opacity: 0.9
  },
  chatTitle: {
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis"
  },
  main: {
    flex: 1,
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
    background: "linear-gradient(135deg, #161a24, #111827)"
  },
  header: {
    height: "70px",
    minHeight: "70px",
    borderBottom: "1px solid #333846",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 30px",
    boxSizing: "border-box"
  },
  title: {
    margin: 0,
    fontSize: "22px"
  },
  status: {
    color: "#c5c5d2",
    fontSize: "14px"
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    overflowX: "hidden",
    padding: "30px",
    minHeight: 0,
    boxSizing: "border-box"
  },
  empty: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#c5c5d2",
    fontSize: "22px"
  },
  messageRow: {
    display: "flex",
    marginBottom: "18px",
    width: "100%"
  },
  messageBubble: {
    maxWidth: "70%",
    padding: "14px 18px",
    borderRadius: "14px",
    lineHeight: "1.5",
    fontSize: "16px",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    boxSizing: "border-box"
  },
  inputArea: {
    minHeight: "110px",
    borderTop: "1px solid #333846",
    padding: "20px",
    display: "flex",
    gap: "10px",
    alignItems: "center",
    boxSizing: "border-box"
  },
  textarea: {
    flex: 1,
    height: "70px",
    resize: "none",
    borderRadius: "12px",
    border: "1px solid #4b5563",
    outline: "none",
    padding: "15px",
    fontSize: "16px",
    background: "#252938",
    color: "white",
    boxSizing: "border-box",
    minWidth: 0
  },
  micButton: {
    width: "70px",
    minWidth: "70px",
    height: "70px",
    borderRadius: "12px",
    border: "none",
    background: "#3f4354",
    color: "white",
    fontSize: "24px",
    cursor: "pointer"
  },
  stopButton: {
    width: "70px",
    minWidth: "70px",
    height: "70px",
    borderRadius: "12px",
    border: "none",
    background: "#d9534f",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer"
  },
  sendButton: {
    width: "90px",
    minWidth: "90px",
    height: "70px",
    borderRadius: "12px",
    border: "none",
    background: "#19c37d",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer"
  }
};

export default App;