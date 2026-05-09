import React, { useRef, useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../utils/apiBase";

const styles = {
  bg: {
    minHeight: "100vh",
    minWidth: "100vw",
    position: "fixed",
    top: 0,
    left: 0,
    background: "#6B8E23",
    zIndex: -1,
  },
  container: {
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  chatCard: {
    width: 780,
    maxWidth: "96vw",
    minHeight: 520,
    maxHeight: 720,
    background: "#fff",
    borderRadius: 22,
    boxShadow: "0 6px 40px rgba(34, 197, 94, 0.13)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    position: "relative",
  },
  topRight: {
    position: "absolute",
    top: 14,
    right: 20,
  },
  backBtn: {
    background: "#ffffffff",
    color: "#000000ff",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)",
    transition: "0.2s",
  },
  chatHeader: {
    textAlign: "center",
    fontWeight: 700,
    fontSize: "1.35rem",
    padding: "18px 0",
    color: "#6B8E23",
    borderBottom: "2px solid #e7f7ea",
    letterSpacing: 1.1,
    background: "linear-gradient(to right, #f7fff8, #ffffff)",
  },
  contextBar: {
    padding: "12px 16px",
    background: "#f0fdf4",
    borderBottom: "1px solid #d1e7d4",
    fontSize: "0.88rem",
    color: "#3d5c3d",
    fontWeight: 600,
    display: "flex",
    gap: 16,
    alignItems: "center",
    flexWrap: "wrap",
    lineHeight: 1.4,
  },
  contextItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  contextLabel: {
    fontWeight: 700,
    color: "#6B8E23",
  },
  chatWindow: {
    flex: 1,
    padding: "18px 22px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    scrollBehavior: "smooth",
    background: "#ffffff",
  },
  messageWrapper: { display: "flex", width: "100%" },
  message: {
    padding: "12px 17px",
    borderRadius: 16,
    maxWidth: "75%",
    wordBreak: "break-word",
    fontSize: "1.03rem",
    lineHeight: 1.45,
    boxSizing: "border-box",
    whiteSpace: "pre-wrap",
  },
  userMsgWrapper: { justifyContent: "flex-end" },
  botMsgWrapper: { justifyContent: "flex-start" },
  userMsg: {
    background: "#e5ffd8",
    color: "#6B8E23",
    borderTopRightRadius: 8,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 8,
    boxShadow: "0 2px 5px rgba(0,0,0,0.04)",
    marginRight: 8,
  },
  botMsg: {
    background: "#f0f8ff",
    color: "#1a3a1a",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 8,
    boxShadow: "0 2px 5px rgba(0,0,0,0.04)",
    marginLeft: 8,
  },
  botLoadingMsg: {
    background: "#fff8e1",
    color: "#7a6b00",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 8,
    boxShadow: "0 2px 5px rgba(0,0,0,0.04)",
    marginLeft: 8,
    fontStyle: "italic",
  },
  inlineImage: {
    maxWidth: "100%",
    borderRadius: "10px",
    marginBottom: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 18px",
    borderTop: "1.5px solid #e9f2eb",
    background: "#f9fff8",
  },
  actionBtn: {
    background: "#f0fdf4",
    color: "#6B8E23",
    border: "1.5px solid #6B8E23",
    borderRadius: "50%",
    width: "44px",
    height: "44px",
    minWidth: "44px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    fontSize: "1.2rem",
    transition: "all 0.2s",
  },
  micBtnActive: {
    background: "#ff4d4d",
    color: "#fff",
    border: "1.5px solid #ff4d4d",
    boxShadow: "0 0 12px rgba(255, 77, 77, 0.4)",
  },
  chatInput: {
    flex: 1,
    borderRadius: 12,
    border: "1px solid #c5ffdf",
    fontSize: "1.06rem",
    padding: "12px 14px",
    outline: "none",
    background: "#ffffff",
  },
  sendBtn: {
    background: "#6B8E23",
    color: "#fff",
    border: "none",
    fontWeight: 700,
    borderRadius: "10px",
    fontSize: "1.01rem",
    padding: "10px 20px",
    cursor: "pointer",
    transition: "0.18s",
    boxShadow: "0 1px 7px rgba(41,210,55,.09)",
  },
  previewContainer: {
    padding: "0 18px 10px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "#f9fff8",
  },
  previewImg: {
    height: "50px",
    borderRadius: 8,
    border: "2px solid #6B8E23",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  clearImgBtn: {
    background: "#ff4d4d",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "24px",
    height: "24px",
    cursor: "pointer",
    fontWeight: "bold",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0 1px 4px rgba(0,0,0,0.2)"
  }
};

export default function LearnFarming() {
  const { translate } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const predictionContext = location.state || {};
  const contextCrop = predictionContext.crop || null;
  const contextDisease = predictionContext.disease || null;
  const contextConfidence = predictionContext.confidence || null;

  const [messages, setMessages] = useState(() => {
    if (contextCrop && contextDisease) {
      return [{
        from: "bot",
        text: `👋 Hi! I see you're diagnosing ${contextCrop} with ${contextDisease}. I'm your AI Farm Assistant. Ask me anything about managing this disease, treatment options, or farming practices for ${contextCrop}!`,
      }];
    }
    return [{
      from: "bot",
      text: "👋 Hi! I am your AI Farm Assistant. How can I help you learn about farming today? You can type, upload a leaf 🖼️, or use the Microphone 🎤!",
    }];
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedImage, setAttachedImage] = useState(null); // MULTIMODAL FEATURE
  
  const chatRef = useRef();
  const recognitionRef = useRef(null);

  const [ui, setUi] = useState({
    header: "🤖 AI Farm Assistant",
    placeholder: "Type your farming question...",
    send: "Send",
    botTyping: "Bot is typing... (Analyzing)",
    error: "Sorry, I could not get an answer. Please try again.",
    connection: "Sorry, a connection error occurred.",
    back: "Back"
  });

  useEffect(() => {
    async function doTranslate() {
      setUi({
        header: await translate("🤖 AI Farm Assistant"),
        placeholder: await translate("Type your farming question..."),
        send: await translate("Send"),
        botTyping: await translate("Bot is typing..."),
        error: await translate("Sorry, I could not get an answer. Please try again."),
        connection: await translate("Sorry, a connection error occurred."),
        back: await translate("Back")
      });
    }
    doTranslate();
  }, [translate]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListen = (e) => {
    e.preventDefault();
    if (!recognitionRef.current) {
      alert("Your browser does not support Voice Input. Please try using Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInput(""); 
      recognitionRef.current.start();
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert("Please select a valid image file.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result); // Base64 encoding
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, attachedImage]);

  const cleanResponse = (text) => {
    if (!text) return "";
    return String(text)
      .replace(/\*\*/g, "")
      .replace(/\*\*/g, "")
      .trim();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() && !attachedImage || loading) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const userText = input.trim();
    const sentImage = attachedImage;

    // Display message in UI
    setMessages((m) => [...m, { 
      from: "user", 
      text: userText, 
      img: sentImage 
    }]);

    setInput("");
    setAttachedImage(null); // Clear preview instantly
    setLoading(true);

    try {
      const payload = {
        message: userText || "Analyze this image",
        ...(contextCrop && { crop: contextCrop }),
        ...(contextDisease && { disease: contextDisease }),
        ...(sentImage && { image: sentImage }) // Base-64 sent to backend
      };

      console.log('[Chat] Sending multimodal payload:', { ...payload, image: payload.image ? "<base64_hidden>" : undefined });

      const resp = await apiFetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!resp || !resp.ok) {
        throw new Error(`HTTP ${resp?.status || 'unknown'}`);
      }

      const data = await resp.json();
      const botMsg = data?.reply || data?.response || data?.message || ui.error;
      const cleanedMsg = cleanResponse(botMsg);

      if (!cleanedMsg) {
        setMessages((m) => [...m, { from: "bot", text: ui.error }]);
      } else {
        setMessages((m) => [...m, { from: "bot", text: cleanedMsg }]);
      }
    } catch (err) {
      console.error('[Chat] Multimodal Error:', err);
      const errorMsg = /network|fetch/i.test(String(err)) ? ui.connection : ui.error;
      setMessages((m) => [...m, { from: "bot", text: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={styles.bg}></div>
      <div style={styles.container}>
        <div style={styles.chatCard}>
          <div style={styles.topRight}>
            <button
              style={styles.backBtn}
              onClick={() => navigate(-1)}
            >
              <span role="img" aria-label="back">🔙</span> {ui.back}
            </button>
          </div>

          <div style={styles.chatHeader}>
            {ui.header} 🌍
          </div>

          {(contextCrop || contextDisease) && (
            <div style={styles.contextBar}>
              {contextCrop && (
                <div style={styles.contextItem}>
                  <span style={styles.contextLabel}>Crop:</span>
                  <span>{contextCrop}</span>
                </div>
              )}
              {contextDisease && (
                <div style={styles.contextItem}>
                  <span style={styles.contextLabel}>Disease:</span>
                  <span>{contextDisease}</span>
                </div>
              )}
            </div>
          )}

          <div style={styles.chatWindow} ref={chatRef}>
            {messages.map((msg, i) => {
              const isUser = msg.from === "user";
              return (
                <div
                  key={i}
                  style={{
                    ...styles.messageWrapper,
                    ...(isUser
                      ? styles.userMsgWrapper
                      : styles.botMsgWrapper),
                  }}
                >
                  <div
                    style={{
                      ...styles.message,
                      ...(isUser ? styles.userMsg : styles.botMsg),
                      alignSelf: isUser ? "flex-end" : "flex-start",
                    }}
                  >
                    {msg.img && ( // Render multimodal inline images
                      <img src={msg.img} alt="User upload" style={styles.inlineImage} />
                    )}
                    {msg.text && <div>{msg.text}</div>}
                  </div>
                </div>
              );
            })}
            {loading && (
              <div
                style={{
                  ...styles.messageWrapper,
                  ...styles.botMsgWrapper,
                }}
              >
                <div style={{ ...styles.message, ...styles.botLoadingMsg }}>
                  {ui.botTyping}
                </div>
              </div>
            )}
          </div>

          {attachedImage && (
            <div style={styles.previewContainer}>
              <img src={attachedImage} alt="Attachment preview" style={styles.previewImg} />
              <button 
                type="button" 
                onClick={() => setAttachedImage(null)} 
                style={styles.clearImgBtn}
                title="Remove image"
              >
                ✕
              </button>
            </div>
          )}

          <form style={styles.inputRow} onSubmit={handleSendMessage}>
            <label style={styles.actionBtn} title="Upload crop image 🖼️">
              <input 
                type="file" 
                accept="image/*" 
                style={{ display: "none" }} 
                onChange={handleImageChange}
                disabled={loading}
              />
              🖼️
            </label>

            <button
              type="button"
              onClick={toggleListen}
              style={{
                ...styles.actionBtn,
                ...(isListening ? styles.micBtnActive : {}),
              }}
              title={isListening ? "Stop listening" : "🎤 Speak"}
            >
              {isListening ? "⏹️" : "🎤"}
            </button>

            <input
              style={styles.chatInput}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening... Speak now!" : ui.placeholder}
              disabled={loading}
            />
            
            <button
              style={styles.sendBtn}
              type="submit"
              disabled={loading || (!input.trim() && !attachedImage)}
            >
              {ui.send}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
