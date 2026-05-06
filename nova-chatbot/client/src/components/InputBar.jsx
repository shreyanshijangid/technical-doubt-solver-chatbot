import { useState, useRef, useEffect } from 'react';
import styles from '../styles/InputBar.module.css';

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const InputBar = ({ onSend, disabled }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); handleSend(); }
  };

  const handleSend = () => {
    if (!input.trim() || disabled) return;
    onSend(input);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AXON anything... (Ctrl+Enter to send)"
          disabled={disabled}
          rows={1}
        />
        <div className={styles.footer}>
          {input.length > 200 && (
            <span className={styles.counter}>{input.length} chars</span>
          )}
          {input.length <= 200 && (
            <span className={styles.hint}>Ctrl+Enter to send · Enter for newline</span>
          )}
          <button
            className={styles.sendBtn}
            onClick={handleSend}
            disabled={!input.trim() || disabled}
          >
            <SendIcon />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputBar;
