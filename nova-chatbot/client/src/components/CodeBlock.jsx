import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      position: 'relative',
      margin: '0.75rem 0',
      borderRadius: '10px',
      overflow: 'hidden',
      border: '1px solid rgba(139, 92, 246, 0.2)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
    }}>
      {/* Header bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(10, 5, 25, 0.9)',
        padding: '0.4rem 0.9rem',
        borderBottom: '1px solid rgba(139,92,246,0.15)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Traffic lights */}
          {['#f43f5e','#fbbf24','#10b981'].map((c,i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.7 }} />
          ))}
          <span style={{ fontFamily: 'var(--font-code)', fontSize: '0.7rem', color: 'rgba(139,92,246,0.8)', marginLeft: '0.35rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            {language || 'code'}
          </span>
        </div>
        <button
          onClick={handleCopy}
          style={{
            background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(139,92,246,0.1)',
            border: copied ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(139,92,246,0.25)',
            borderRadius: '6px',
            color: copied ? '#10b981' : 'rgba(203,213,225,0.7)',
            cursor: 'pointer',
            fontFamily: 'var(--font-code)',
            fontSize: '0.7rem',
            padding: '0.2rem 0.6rem',
            transition: 'all 0.2s',
            letterSpacing: '0.5px'
          }}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: '#060612',
          fontSize: '0.875rem',
          fontFamily: 'var(--font-code)',
          lineHeight: 1.6,
        }}
        showLineNumbers={value.split('\n').length > 4}
        lineNumberStyle={{ color: 'rgba(100,116,139,0.4)', fontSize: '0.75rem' }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;
