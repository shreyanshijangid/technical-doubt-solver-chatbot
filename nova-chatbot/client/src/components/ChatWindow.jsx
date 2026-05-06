import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import styles from '../styles/ChatWindow.module.css';

const ChatWindow = ({ messages, isTyping }) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <div className={styles.container}>
      <div className={styles.messagesArea} ref={scrollRef}>
        {messages.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyOrb}></div>
            <div className={styles.emptyLogo}>⬡</div>
            <h2 className={styles.emptyTitle}>How can AXON help you today?</h2>
            <p className={styles.emptySubtitle}>Ask anything about code, DSA, OS, DBMS, Math, or paste broken code to debug.</p>
            <div className={styles.emptyChips}>
              {['Explain recursion with examples', 'Fix my Python code', 'What is a binary search tree?', 'Explain TCP vs UDP'].map(t => (
                <div key={t} className={styles.chip}>{t}</div>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.list}>
            {messages.map((msg, i) => <MessageBubble key={i} message={msg} />)}
            {isTyping && (
              <div className={styles.typingWrap}>
                <div className={styles.aiLabel}>AXON</div>
                <div className={styles.typingBubble}>
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
