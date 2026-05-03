import { useState, forwardRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MoreVertical, MessageCircle, HelpCircle, X, Phone, Mail, User, Send } from "lucide-react";

const FloatingButtons = forwardRef<HTMLDivElement>((_props, ref) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<{ from: "user" | "bot"; text: string }[]>([
    { from: "bot", text: "Hello! How can I help you today?" },
  ]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    setChatMessages((prev) => [...prev, { from: "user", text: chatMessage }]);
    setChatMessage("");
    // Simulate bot reply
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { from: "bot", text: "Thank you for your message. Our team will get back to you soon. For urgent issues, please call 1930." },
      ]);
    }, 1000);
  };

  return (
    <div ref={ref} className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2">
      {/* Chat box */}
      {chatOpen && (
        <div className="bg-card border border-border rounded-xl shadow-lg w-80 mb-2 flex flex-col overflow-hidden" style={{ height: "400px" }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-primary text-primary-foreground">
            <span className="font-semibold text-sm">Traan AI Chat</span>
            <button onClick={() => setChatOpen(false)}><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${msg.from === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border p-3 flex gap-2">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <button onClick={handleSendMessage} className="w-9 h-9 rounded-md bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Help panel */}
      {helpOpen && (
        <div className="bg-card border border-border rounded-xl shadow-lg p-4 w-64 mb-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-foreground">{t("floating.help")}</h4>
            <button onClick={() => setHelpOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
          <div className="space-y-3">
            <button className="flex items-center gap-2 w-full text-sm text-foreground hover:text-primary transition-colors">
              <User className="h-4 w-4" /> {t("floating.talkHuman")}
            </button>
            <div className="text-sm">
              <p className="font-medium text-foreground flex items-center gap-2 mb-1"><Phone className="h-4 w-4" /> {t("floating.helplineNumbers")}</p>
              <p className="text-muted-foreground text-xs pl-6">Cybercrime: 1930 · Women: 181 · Police: 112</p>
            </div>
            <div className="text-sm">
              <p className="font-medium text-foreground flex items-center gap-2"><Mail className="h-4 w-4" /> {t("floating.contactEmail")}</p>
              <p className="text-muted-foreground text-xs pl-6">support@traanai.com</p>
            </div>
          </div>
        </div>
      )}

      {/* Buttons */}
      {expanded && (
        <div className="flex flex-col gap-2 items-end">
          <button
            onClick={() => { setHelpOpen(!helpOpen); setChatOpen(false); }}
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:opacity-90 transition-opacity"
            title={t("floating.help")}
          >
            <HelpCircle className="h-5 w-5" />
          </button>
          <button
            onClick={() => { setChatOpen(!chatOpen); setHelpOpen(false); }}
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:opacity-90 transition-opacity"
            title={t("floating.chat")}
          >
            <MessageCircle className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Toggle */}
      <button
        onClick={() => { setExpanded(!expanded); if (expanded) { setHelpOpen(false); setChatOpen(false); } }}
        className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center shadow-md hover:opacity-90 transition-opacity"
      >
        {expanded ? <X className="h-5 w-5" /> : <MoreVertical className="h-5 w-5" />}
      </button>
    </div>
  );
});

FloatingButtons.displayName = "FloatingButtons";

export default FloatingButtons;
