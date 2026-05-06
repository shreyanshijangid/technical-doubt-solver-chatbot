const TypingIndicator = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1rem' }}>
    <span style={{ fontFamily: 'var(--font-code)', fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>
      AXON IS THINKING
    </span>
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
      {[0, 0.18, 0.36].map((delay, i) => (
        <div key={i} style={{
          width: '5px', height: '5px',
          borderRadius: '50%',
          background: 'var(--accent)',
          boxShadow: '0 0 6px var(--accent)',
          animation: `axon-bounce 1.2s ${delay}s infinite ease-in-out both`
        }} />
      ))}
    </div>
    <style>{`
      @keyframes axon-bounce {
        0%, 80%, 100% { transform: scale(0.4); opacity: 0.4; }
        40% { transform: scale(1); opacity: 1; }
      }
    `}</style>
  </div>
);

export default TypingIndicator;
