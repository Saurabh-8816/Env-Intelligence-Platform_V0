import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, Upload, FileText, Trash2, Plus, Bot, User, Loader2 } from "lucide-react";

interface Document { id: number; originalName: string; fileSize: number; uploadedAt: string; }
interface Conversation { id: number; title: string; createdAt: string; }
interface Message { id: number; conversationId: number; role: string; content: string; createdAt: string; }

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function MessageBubble({ msg }: { msg: Message | { role: string; content: string; streaming?: boolean } }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start",
      flexDirection: isUser ? "row-reverse" : "row", marginBottom: 14 }}>
      <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
        background: isUser ? "#1D4ED8" : "#15803D",
        display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isUser ? <User size={14} color="white" /> : <Bot size={14} color="white" />}
      </div>
      <div style={{ maxWidth: "75%",
        background: isUser ? "#EFF6FF" : "white",
        border: `1px solid ${isUser ? "#BFDBFE" : "#E2E8F0"}`,
        borderRadius: isUser ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
        padding: "10px 14px", fontSize: 13, lineHeight: 1.6, color: "#1e293b",
        whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {"streaming" in msg && msg.streaming ? (
          <span>{msg.content}<span style={{ display: "inline-block", animation: "blink 1s infinite", marginLeft: 2 }}>▌</span></span>
        ) : msg.content}
      </div>
    </div>
  );
}

export default function EIAChat() {
  const qc = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState("");
  const [uploading, setUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: docs = [] } = useQuery<Document[]>({
    queryKey: ["documents"],
    queryFn: () => fetch("/api/documents").then(r => r.json()),
  });

  const { data: convs = [] } = useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: () => fetch("/api/chat/conversations").then(r => r.json()),
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery<Message[]>({
    queryKey: ["messages", activeConvId],
    queryFn: () => activeConvId ? fetch(`/api/chat/conversations/${activeConvId}/messages`).then(r => r.json()) : [],
    enabled: !!activeConvId,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamBuffer]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    await fetch("/api/documents/upload", { method: "POST", body: form });
    qc.invalidateQueries({ queryKey: ["documents"] });
    setUploading(false);
    e.target.value = "";
  };

  const deleteDoc = async (id: number) => {
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    qc.invalidateQueries({ queryKey: ["documents"] });
  };

  const newChat = async (documentId?: number) => {
    const docName = documentId ? docs.find(d => d.id === documentId)?.originalName : undefined;
    const title = docName ? `EIA: ${docName.replace(".pdf", "")}` : `Session ${new Date().toLocaleTimeString()}`;
    const r = await fetch("/api/chat/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, ...(documentId ? { documentId } : {}) }),
    });
    const conv = await r.json();
    qc.invalidateQueries({ queryKey: ["conversations"] });
    setActiveConvId(conv.id);
  };

  const deleteConv = async (id: number) => {
    await fetch(`/api/chat/conversations/${id}`, { method: "DELETE" });
    qc.invalidateQueries({ queryKey: ["conversations"] });
    if (activeConvId === id) setActiveConvId(null);
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeConvId || streaming) return;
    const text = input.trim();
    setInput("");
    setStreaming(true);
    setStreamBuffer("");

    const res = await fetch(`/api/chat/conversations/${activeConvId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buf = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const d = JSON.parse(line.slice(6));
            if (d.content) buf += d.content;
            if (d.done) break;
          } catch { /* ignore */ }
        }
      }
      setStreamBuffer(buf);
    }

    setStreaming(false);
    setStreamBuffer("");
    refetchMessages();
  };

  const allMessages: ({ role: string; content: string; id?: number; streaming?: boolean })[] = [
    ...messages,
    ...(streaming ? [{ role: "assistant", content: streamBuffer, streaming: true }] : []),
  ];

  return (
    <div style={{ padding: "24px 28px", height: "calc(100vh - 0px)", display: "flex", flexDirection: "column" }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>EIA Chat — AI Environmental Assistant</h1>
        <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Upload EIA reports and ask questions powered by RAG + GPT</p>
      </div>

      <div style={{ display: "flex", gap: 16, flex: 1, minHeight: 0 }}>
        {/* Sidebar */}
        <div style={{ width: 240, display: "flex", flexDirection: "column", gap: 12, flexShrink: 0 }}>
          {/* Documents */}
          <div style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0", overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", borderBottom: "1px solid #F1F5F9",
              display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>📄 Documents</span>
              <button data-testid="button-upload-doc" onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{ fontSize: 11, background: "#F0FDF4", color: "#15803D", border: "1px solid #86EFAC",
                  borderRadius: 6, padding: "3px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                {uploading ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> : <Upload size={11} />}
                Upload
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf,.txt" onChange={handleUpload}
              style={{ display: "none" }} data-testid="input-file-upload" />
            <div style={{ maxHeight: 200, overflowY: "auto" }}>
              {docs.length === 0 ? (
                <div style={{ padding: "14px", fontSize: 11.5, color: "#94a3b8", textAlign: "center" }}>
                  No documents yet
                </div>
              ) : docs.map(doc => (
                <div key={doc.id} style={{ padding: "8px 12px", borderBottom: "1px solid #F8FAFC",
                  display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={12} color="#64748b" style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 500, color: "#1e293b",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {doc.originalName}
                    </div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>{formatBytes(doc.fileSize)}</div>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button data-testid={`button-chat-doc-${doc.id}`} onClick={() => newChat(doc.id)}
                      style={{ fontSize: 10, background: "#EFF6FF", color: "#2563EB", border: "1px solid #BFDBFE",
                        borderRadius: 5, padding: "2px 6px", cursor: "pointer" }}>
                      Chat
                    </button>
                    <button data-testid={`button-delete-doc-${doc.id}`} onClick={() => deleteDoc(doc.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                      <Trash2 size={11} color="#ef4444" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conversations */}
          <div style={{ background: "white", borderRadius: 12, border: "1px solid #E2E8F0", overflow: "hidden", flex: 1 }}>
            <div style={{ padding: "12px 14px", borderBottom: "1px solid #F1F5F9",
              display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>💬 Conversations</span>
              <button data-testid="button-new-chat" onClick={() => newChat()}
                style={{ background: "#1D4ED8", color: "white", border: "none", borderRadius: 6,
                  padding: "3px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, fontSize: 11 }}>
                <Plus size={11} /> New
              </button>
            </div>
            <div style={{ overflowY: "auto", maxHeight: 300 }}>
              {convs.length === 0 ? (
                <div style={{ padding: "14px", fontSize: 11.5, color: "#94a3b8", textAlign: "center" }}>
                  Start a new chat
                </div>
              ) : convs.map(conv => (
                <div key={conv.id} data-testid={`conv-item-${conv.id}`}
                  onClick={() => setActiveConvId(conv.id)}
                  style={{ padding: "9px 12px", borderBottom: "1px solid #F8FAFC", cursor: "pointer",
                    background: activeConvId === conv.id ? "#EFF6FF" : "white",
                    display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 11.5, fontWeight: activeConvId === conv.id ? 600 : 400,
                    color: activeConvId === conv.id ? "#1D4ED8" : "#475569",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                    {conv.title}
                  </div>
                  <button data-testid={`button-delete-conv-${conv.id}`}
                    onClick={e => { e.stopPropagation(); deleteConv(conv.id); }}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 2, flexShrink: 0 }}>
                    <Trash2 size={11} color="#94a3b8" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column",
          background: "white", borderRadius: 14, border: "1px solid #E2E8F0", overflow: "hidden" }}>
          {activeConvId ? (
            <>
              <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
                {allMessages.length === 0 && !streaming && (
                  <div style={{ textAlign: "center", color: "#94a3b8", marginTop: 60 }}>
                    <Bot size={40} color="#CBD5E1" style={{ marginBottom: 12 }} />
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Ask about the environment</div>
                    <div style={{ fontSize: 12 }}>
                      Try: "What are the key environmental concerns in this EIA?" or<br />
                      "What does AQI 150 mean for public health?"
                    </div>
                  </div>
                )}
                {allMessages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
                <div ref={bottomRef} />
              </div>
              <div style={{ padding: "12px 16px", borderTop: "1px solid #F1F5F9",
                display: "flex", gap: 10, alignItems: "flex-end" }}>
                <textarea data-testid="input-message"
                  value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Ask about AQI, water quality, EIA reports…"
                  rows={2}
                  style={{ flex: 1, border: "1px solid #E2E8F0", borderRadius: 10, padding: "10px 14px",
                    fontSize: 13, resize: "none", fontFamily: "inherit", outline: "none",
                    background: streaming ? "#F8FAFC" : "white" }}
                  disabled={streaming}
                />
                <button data-testid="button-send" onClick={sendMessage}
                  disabled={streaming || !input.trim()}
                  style={{ background: streaming ? "#94a3b8" : "#1D4ED8", color: "white", border: "none",
                    borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center",
                    justifyContent: "center", cursor: streaming ? "not-allowed" : "pointer", flexShrink: 0 }}>
                  {streaming ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={16} />}
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", color: "#94a3b8" }}>
              <Bot size={48} color="#CBD5E1" style={{ marginBottom: 16 }} />
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Select or start a conversation</div>
              <div style={{ fontSize: 12, textAlign: "center", maxWidth: 280 }}>
                Upload an EIA report and click "Chat" to analyse it, or start a new general environmental Q&A session.
              </div>
              <button data-testid="button-start-new-chat" onClick={() => newChat()}
                style={{ marginTop: 18, background: "#1D4ED8", color: "white", border: "none",
                  borderRadius: 9, padding: "10px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6 }}>
                <Plus size={14} /> New Chat Session
              </button>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </div>
  );
}
