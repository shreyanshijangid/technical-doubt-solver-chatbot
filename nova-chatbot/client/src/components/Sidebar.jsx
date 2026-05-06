import { useState, useRef } from 'react';
import styles from '../styles/Sidebar.module.css';

const ChevronIcon = ({ dir }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {dir === 'right' ? <polyline points="9 18 15 12 9 6" /> : <polyline points="15 18 9 12 15 6" />}
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const FolderIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

const ChatIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PanelIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" />
  </svg>
);

const Sidebar = ({
  open, onToggle,
  conversations, projects,
  activeConvId,
  onNewConversation, onLoadConversation,
  onDeleteConversation, onRenameConversation,
  onCreateProject, onDeleteProject, onMoveToProject
}) => {
  const [search, setSearch] = useState('');
  const [expandedProjects, setExpandedProjects] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const editRef = useRef(null);
  const projInputRef = useRef(null);

  const toggleProject = (pid) => setExpandedProjects(p => ({ ...p, [pid]: !p[pid] }));

  const startRename = (conv, e) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditingTitle(conv.title);
    setTimeout(() => editRef.current?.focus(), 50);
  };

  const commitRename = () => {
    if (editingTitle.trim()) onRenameConversation(editingId, editingTitle.trim());
    setEditingId(null);
  };

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      onCreateProject(newProjectName.trim());
      setNewProjectName('');
      setCreatingProject(false);
    }
  };

  const filtered = conversations.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase())
  );

  const unassigned = filtered.filter(c => !c.projectId);
  const formatTime = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' });
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const ConvItem = ({ conv }) => (
    <div
      className={`${styles.convItem} ${activeConvId === conv.id ? styles.active : ''}`}
      onClick={() => onLoadConversation(conv.id)}
    >
      <ChatIcon />
      {editingId === conv.id ? (
        <input
          ref={editRef}
          className={styles.editInput}
          value={editingTitle}
          onChange={e => setEditingTitle(e.target.value)}
          onBlur={commitRename}
          onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditingId(null); }}
          onClick={e => e.stopPropagation()}
        />
      ) : (
        <span className={styles.convTitle} onDoubleClick={(e) => startRename(conv, e)}>
          {conv.title || 'Untitled'}
        </span>
      )}
      <span className={styles.convTime}>{formatTime(conv.updatedAt || conv.createdAt)}</span>
      <button
        className={styles.deleteBtn}
        onClick={e => { e.stopPropagation(); onDeleteConversation(conv.id); }}
        title="Delete"
      >
        <TrashIcon />
      </button>
    </div>
  );

  if (!open) {
    return (
      <div className={styles.collapsed}>
        <button className={styles.toggleBtn} onClick={onToggle} title="Open sidebar">
          <PanelIcon />
        </button>
        <button className={styles.newBtnCollapsed} onClick={onNewConversation} title="New chat">
          <PlusIcon />
        </button>
      </div>
    );
  }

  return (
    <aside className={styles.sidebar}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandLogo}>⬡</div>
          <span className={styles.brandName}>AXON</span>
        </div>
        <button className={styles.toggleBtn} onClick={onToggle} title="Close sidebar">
          <PanelIcon />
        </button>
      </div>

      {/* New Chat */}
      <button className={styles.newChatBtn} onClick={onNewConversation}>
        <PlusIcon />
        <span>New conversation</span>
      </button>

      {/* Search */}
      <div className={styles.searchWrap}>
        <SearchIcon />
        <input
          className={styles.searchInput}
          placeholder="Search conversations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.scrollArea}>
        {/* Projects */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span>PROJECTS</span>
            <button className={styles.addBtn} onClick={() => { setCreatingProject(true); setTimeout(() => projInputRef.current?.focus(), 50); }} title="New project">
              <PlusIcon />
            </button>
          </div>

          {creatingProject && (
            <div className={styles.newProjectRow}>
              <input
                ref={projInputRef}
                className={styles.editInput}
                placeholder="Project name..."
                value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleCreateProject();
                  if (e.key === 'Escape') { setCreatingProject(false); setNewProjectName(''); }
                }}
                onBlur={() => { if (!newProjectName.trim()) setCreatingProject(false); }}
              />
            </div>
          )}

          {projects.length === 0 && !creatingProject && (
            <p className={styles.emptyHint}>No projects yet</p>
          )}

          {projects.map(proj => {
            const projConvs = filtered.filter(c => c.projectId === proj.id);
            const isOpen = expandedProjects[proj.id];
            return (
              <div key={proj.id}>
                <div className={styles.projectRow} onClick={() => toggleProject(proj.id)}>
                  <div className={styles.projectLeft}>
                    <span className={styles.chevron}><ChevronIcon dir={isOpen ? 'down' : 'right'} /></span>
                    <FolderIcon />
                    <span className={styles.projectName}>{proj.name}</span>
                    <span className={styles.badge}>{projConvs.length}</span>
                  </div>
                  <button
                    className={styles.deleteBtn}
                    onClick={e => { e.stopPropagation(); onDeleteProject(proj.id); }}
                    title="Delete project"
                  >
                    <TrashIcon />
                  </button>
                </div>
                {isOpen && (
                  <div className={styles.projectConvs}>
                    {projConvs.length === 0 && <p className={styles.emptyHint}>Empty project</p>}
                    {projConvs.map(c => <ConvItem key={c.id} conv={c} />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Recents */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span>RECENT</span>
            <span className={styles.badge}>{unassigned.length}</span>
          </div>
          {unassigned.length === 0 && (
            <p className={styles.emptyHint}>Start a new conversation ↑</p>
          )}
          {unassigned.map(c => <ConvItem key={c.id} conv={c} />)}
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.footerInfo}>
          <div className={styles.footerDot}></div>
          <span>AXON · Technical Mentor</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
