
import { useEffect, useState } from "react";
import {
  Activity,
  Brain,
  Cpu,
  MessageSquare,
  Mic,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

type Memory = {
  memory_key: string;
  memory_value: string;
  category: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Good day. MEDINA systems are online. How may I assist you today?",
    },
  ]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

  async function checkApi() {
    try {
      const response = await fetch(`${API}/health`);
      setApiOnline(response.ok);
    } catch {
      setApiOnline(false);
    }
  }

  
async function loadMemories() {
  try {
    const response = await fetch(`${API}/api/v1/memory`);

    if (!response.ok) {
      throw new Error(`Memory API returned ${response.status}`);
    }

    const data = await response.json();

    const rawMemories = Array.isArray(data)
      ? data
      : Array.isArray(data?.memories)
        ? data.memories
        : [];

    const normalizedMemories: Memory[] = rawMemories.map(
      (entry: unknown) => {
        const item =
          typeof entry === "object" && entry !== null
            ? (entry as Record<string, unknown>)
            : {};

        return {
          memory_key: String(
            item.memory_key ?? item.key ?? item.id ?? "unknown"
          ),
          memory_value: String(
            item.memory_value ?? item.value ?? ""
          ),
          category: String(item.category ?? "general"),
        };
      }
    );

    setMemories(normalizedMemories);
  } catch (error) {
    console.error("Could not load memories:", error);
  }
}


  useEffect(() => {
    checkApi();
    loadMemories();

    const interval = setInterval(checkApi, 10000);
    return () => clearInterval(interval);
  }, []);

  async function sendMessage() {
    const text = message.trim();
    if (!text || loading) return;

    setMessages((current) => [...current, { role: "user", content: text }]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversation_id: conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();

      setConversationId(data.conversation_id);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);

      loadMemories();
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "I cannot reach my backend at the moment. Please check that MEDINA API is running.",
        },
      ]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="medina-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Cpu size={25} />
          </div>
          <div>
            <h1>M.E.D.I.N.A</h1>
            <span>PERSONAL AI SYSTEM</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN SYSTEM</div>

        <nav>
          <div className="nav-item active">
            <Activity size={18} />
            <span>Overview</span>
          </div>
          <div className="nav-item">
            <MessageSquare size={18} />
            <span>AI Interface</span>
          </div>
          <div className="nav-item">
            <Brain size={18} />
            <span>Memory Center</span>
          </div>
          <div className="nav-item">
            <Mic size={18} />
            <span>Voice Control</span>
          </div>
          <div className="nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </div>
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-icon">
            <ShieldCheck size={19} />
          </div>
          <div>
            <strong>Private System</strong>
            <span>Local interface</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">PERSONAL INTELLIGENCE</span>
            <h2>System Overview</h2>
          </div>

          <div className="topbar-status">
            <span className={`status-dot ${apiOnline ? "online" : "offline"}`} />
            {apiOnline ? "SYSTEM ONLINE" : "API OFFLINE"}
            <div className="avatar">A</div>
          </div>
        </header>

        <section className="welcome">
          <div>
            <div className="welcome-tag">
              <Sparkles size={14} /> YOUR PERSONAL AI
            </div>
            <h2>
              Good day, <span>Azar.</span>
            </h2>
            <p>
              All systems are standing by. Your personal assistant is ready.
            </p>
          </div>
          <div className="reactor">
            <div className="reactor-inner">
              <div className="reactor-core">
                <Zap size={30} />
              </div>
            </div>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-heading">
              <span>API CONNECTION</span>
              <Wifi size={18} />
            </div>
            <strong className={apiOnline ? "good" : "bad"}>
              {apiOnline ? "CONNECTED" : "DISCONNECTED"}
            </strong>
            <small>MEDINA Core</small>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>LONG-TERM MEMORY</span>
              <Brain size={18} />
            </div>
            <strong>{memories.length}</strong>
            <small>Stored memories</small>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>AI ENGINE</span>
              <Cpu size={18} />
            </div>
            <strong className="good">READY</strong>
            <small>OpenAI API</small>
          </div>
        </section>

        <section className="workspace">
          <div className="chat-panel panel">
            <div className="panel-header">
              <div>
                <span className="eyebrow">INTERACTION</span>
                <h3>AI Interface</h3>
              </div>
              <span className="live-label">
                <span className="status-dot online" /> LIVE
              </span>
            </div>

            <div className="messages">
              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`message ${item.role === "user" ? "user-message" : "ai-message"}`}
                >
                  {item.role === "assistant" && (
                    <div className="message-avatar">
                      <Cpu size={17} />
                    </div>
                  )}
                  <div className="message-content">
                    <span>{item.role === "user" ? "YOU" : "MEDINA"}</span>
                    <p>{item.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="typing">MEDINA is processing...</div>
              )}
            </div>

            <form
              className="chat-input"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
            >
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Talk to MEDINA..."
                disabled={loading}
              />
              <button type="submit" disabled={loading || !message.trim()}>
                <Send size={18} />
              </button>
            </form>
          </div>

          <div className="memory-panel panel">
            <div className="panel-header">
              <div>
                <span className="eyebrow">PERSISTENT DATA</span>
                <h3>Memory Center</h3>
              </div>
              <Brain size={20} />
            </div>

            <div className="memory-count">
              <strong>{memories.length}</strong>
              <span>MEMORIES STORED</span>
            </div>

            <div className="memory-list">
              {memories.length > 0 ? (
                memories.map((memory) => (
                  <div className="memory-item" key={memory.memory_key}>
                    <div className="memory-icon">
                      <Brain size={16} />
                    </div>
                    <div>
                      <strong>{memory.memory_key.replaceAll("_", " ")}</strong>
                      <p>{memory.memory_value}</p>
                      <small>{memory.category}</small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-memory">
                  No memories found. Start a conversation to build memory.
                </p>
              )}
            </div>

            <button className="refresh-button" onClick={loadMemories}>
              Refresh memories
            </button>
          </div>
        </section>

        <footer>
          <span>M.E.D.I.N.A PERSONAL AI SYSTEM</span>
          <span>VERSION 0.5.0 · DEVELOPMENT BUILD</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
