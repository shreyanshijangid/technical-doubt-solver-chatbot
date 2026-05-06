import { useState, useRef, useEffect, useCallback } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import SubjectSelector from './components/SubjectSelector';
import StatusBar from './components/StatusBar';
import Sidebar from './components/Sidebar';

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const loadFromStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

function App() {
  const [conversations, setConversations] = useState(() => loadFromStorage('axon-conversations', []));
  const [projects, setProjects] = useState(() => loadFromStorage('axon-projects', []));
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [subject, setSubject] = useState('All');
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Persist conversations
  useEffect(() => {
    localStorage.setItem('axon-conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Persist projects
  useEffect(() => {
    localStorage.setItem('axon-projects', JSON.stringify(projects));
  }, [projects]);

  // Server status check
  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/status');
        setIsOnline(res.ok);
      } catch { setIsOnline(false); }
    };
    check();
  }, []);

  // --- Conversation Management ---
  const startNewConversation = useCallback((projectId = null) => {
    setActiveConvId(null);
    setMessages([]);
    setSubject('All');
  }, []);

  const loadConversation = useCallback((convId) => {
    const conv = conversations.find(c => c.id === convId);
    if (!conv) return;
    setActiveConvId(convId);
    setMessages(conv.messages);
    setSubject(conv.subject || 'All');
  }, [conversations]);

  const deleteConversation = useCallback((convId) => {
    setConversations(prev => prev.filter(c => c.id !== convId));
    if (activeConvId === convId) {
      setActiveConvId(null);
      setMessages([]);
    }
  }, [activeConvId]);

  const renameConversation = useCallback((convId, newTitle) => {
    setConversations(prev =>
      prev.map(c => c.id === convId ? { ...c, title: newTitle } : c)
    );
  }, []);

  const createProject = useCallback((name) => {
    const project = { id: generateId(), name, color: '#8b5cf6', createdAt: Date.now() };
    setProjects(prev => [project, ...prev]);
    return project.id;
  }, []);

  const deleteProject = useCallback((projectId) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    setConversations(prev => prev.map(c => c.projectId === projectId ? { ...c, projectId: null } : c));
  }, []);

  const moveConversationToProject = useCallback((convId, projectId) => {
    setConversations(prev =>
      prev.map(c => c.id === convId ? { ...c, projectId } : c)
    );
  }, []);

  // --- Messaging ---
  const saveUpdatedMessages = useCallback((convId, newMessages, title, subjectValue) => {
    setConversations(prev => {
      const exists = prev.find(c => c.id === convId);
      if (exists) {
        return prev.map(c => c.id === convId
          ? { ...c, messages: newMessages, updatedAt: Date.now() }
          : c
        );
      } else {
        return [{
          id: convId,
          title,
          projectId: null,
          messages: newMessages,
          subject: subjectValue,
          createdAt: Date.now(),
          updatedAt: Date.now()
        }, ...prev];
      }
    });
  }, []);

  const sendMessage = async (text) => {
    if (!text.trim() || isTyping) return;

    const userMsg = { role: 'user', content: text, timestamp: Date.now() };
    const withUser = [...messages, userMsg];
    setMessages(withUser);
    setIsTyping(true);

    // Determine conversation id and title
    let convId = activeConvId;
    let convTitle = text.slice(0, 50);
    if (!convId) {
      convId = generateId();
      setActiveConvId(convId);
    }

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: withUser.map(m => ({ role: m.role, content: m.content })),
          subject
        })
      });

      if (!response.ok) {
        let errMsg = `API Error: ${response.statusText}`;
        try {
          const errData = await response.json();
          if (errData?.error) errMsg = errData.error;
        } catch {}
        throw new Error(errMsg);
      }

      const aiMsg = { role: 'assistant', content: '', timestamp: Date.now() };
      const withAi = [...withUser, aiMsg];
      setMessages(withAi);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          setMessages(prev => {
            const updated = [...prev];
            const last = { ...updated[updated.length - 1] };
            last.content = accumulated.trim();
            updated[updated.length - 1] = last;
            // Save to storage after stream ends
            saveUpdatedMessages(convId, updated, convTitle, subject);
            return updated;
          });
          break;
        }
        accumulated += decoder.decode(value, { stream: true });
        setMessages(prev => {
          const updated = [...prev];
          const last = { ...updated[updated.length - 1] };
          last.content = accumulated;
          updated[updated.length - 1] = last;
          return updated;
        });
      }
    } catch (error) {
      const errMsg = { role: 'assistant', content: `**⚠ Error:** ${error.message}`, isError: true, timestamp: Date.now() };
      setMessages(prev => {
        const updated = [...prev, errMsg];
        saveUpdatedMessages(convId, updated, convTitle, subject);
        return updated;
      });
    } finally {
      setIsTyping(false);
    }
  };

  const clearCurrentChat = async () => {
    try { await fetch('http://localhost:5000/api/clear', { method: 'POST' }); } catch {}
    setMessages([]);
    setActiveConvId(null);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', position: 'relative', zIndex: 1 }}>
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
        conversations={conversations}
        projects={projects}
        activeConvId={activeConvId}
        onNewConversation={startNewConversation}
        onLoadConversation={loadConversation}
        onDeleteConversation={deleteConversation}
        onRenameConversation={renameConversation}
        onCreateProject={createProject}
        onDeleteProject={deleteProject}
        onMoveToProject={moveConversationToProject}
      />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        padding: '1rem',
        gap: '0.75rem',
        overflow: 'hidden',
      }}>
        <StatusBar
          isOnline={isOnline}
          onClear={clearCurrentChat}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(o => !o)}
        />
        <SubjectSelector activeSubject={subject} onSelect={setSubject} />
        <ChatWindow messages={messages} isTyping={isTyping} />
        <InputBar onSend={sendMessage} disabled={isTyping} />
      </div>
    </div>
  );
}

export default App;
