import styles from '../styles/StatusBar.module.css';

const PanelIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" />
  </svg>
);

const TrashIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const StatusBar = ({ isOnline, onClear, sidebarOpen, onToggleSidebar }) => {
  return (
    <div className={styles.bar}>
      <div className={styles.left}>
        {!sidebarOpen && (
          <button className={styles.iconBtn} onClick={onToggleSidebar} title="Open sidebar">
            <PanelIcon />
          </button>
        )}
        <div className={styles.titleGroup}>
          <span className={styles.title}>⬡ AXON</span>
          <span className={styles.subtitle}>AI TECHNICAL MENTOR</span>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.status}>
          <span className={`${styles.dot} ${isOnline ? styles.online : styles.offline}`} />
          <span className={styles.statusLabel}>{isOnline ? 'CONNECTED' : 'OFFLINE'}</span>
        </div>
        <button className={styles.iconBtn} onClick={onClear} title="Clear chat">
          <TrashIcon />
        </button>
      </div>
    </div>
  );
};

export default StatusBar;
