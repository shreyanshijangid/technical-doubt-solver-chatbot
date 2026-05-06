import styles from '../styles/SubjectSelector.module.css';

const subjects = [
  { id: 'All',      icon: '◈', desc: 'Everything' },
  { id: 'Coding',   icon: '⌨', desc: 'JS · Python · C++ · Java · React' },
  { id: 'DSA',      icon: '⚙', desc: 'Arrays · Trees · Graphs · Sorting' },
  { id: 'OS',       icon: '🖥', desc: 'Processes · Memory · Scheduling' },
  { id: 'DBMS',     icon: '🗄', desc: 'SQL · Normalization · Transactions' },
  { id: 'Networks', icon: '🌐', desc: 'TCP/IP · HTTP · DNS · Protocols' },
  { id: 'Math',     icon: '∑', desc: 'Discrete · Linear Algebra · Stats' },
  { id: 'Debug',    icon: '🐛', desc: 'Paste broken code to get it fixed' },
];

const SubjectSelector = ({ activeSubject, onSelect }) => {
  const active = subjects.find(s => s.id === activeSubject) || subjects[0];

  return (
    <div className={styles.wrapper}>
      <div className={styles.track}>
        {subjects.map(s => (
          <button
            key={s.id}
            className={`${styles.pill} ${activeSubject === s.id ? styles.active : ''}`}
            onClick={() => onSelect(s.id)}
            title={s.desc}
          >
            <span className={styles.icon}>{s.icon}</span>
            {s.id}
          </button>
        ))}
      </div>
      {activeSubject !== 'All' && (
        <div className={styles.contextBanner}>
          <span className={styles.contextIcon}>{active.icon}</span>
          <span className={styles.contextLabel}>
            Focus: <strong>{active.id}</strong>
          </span>
          <span className={styles.contextDesc}>{active.desc}</span>
          <button className={styles.contextClear} onClick={() => onSelect('All')} title="Clear focus">✕</button>
        </div>
      )}
    </div>
  );
};

export default SubjectSelector;
