import ReactMarkdown from 'react-markdown';
import CodeBlock from './CodeBlock';
import styles from '../styles/MessageBubble.module.css';

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        <CodeBlock language={match[1]} value={String(children).replace(/\n$/, '')} />
      ) : (
        <code className={styles.inlineCode} {...props}>{children}</code>
      );
    },
    blockquote({ node, children }) {
      const text = node.children?.map(c => c.children?.[0]?.value || '').join(' ').toLowerCase() || '';
      let extra = '';
      if (text.includes('broken')) extra = styles.broken;
      else if (text.includes('fixed')) extra = styles.fixed;
      return <blockquote className={`${styles.blockquote} ${extra}`}>{children}</blockquote>;
    }
  };

  return (
    <div className={`${styles.wrap} ${isUser ? styles.userWrap : styles.aiWrap}`}>
      {!isUser && <div className={styles.label}>AXON</div>}
      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.aiBubble} ${message.isError ? styles.errorBubble : ''}`}>
        {isUser ? (
          <p className={styles.plainText}>{message.content}</p>
        ) : (
          <ReactMarkdown components={components} className={styles.md}>
            {message.content}
          </ReactMarkdown>
        )}
      </div>
      <span className={styles.time}>{time}</span>
    </div>
  );
};

export default MessageBubble;
