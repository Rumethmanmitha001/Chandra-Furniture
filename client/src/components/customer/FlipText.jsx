import React, { useMemo } from 'react';
import './flip-text.css';

export default function FlipText({
  children,
  className = '',
  duration = 2.2,
  delay = 0,
  loop = true,
  separator = ' ',
  together = false,
}) {
  const words = useMemo(() => children.split(separator), [children, separator]);
  const totalChars = Math.max(Array.from(children).length, 1);
  let charIndex = 0;

  return (
    <span className={`flip-text-wrapper ${className}`} aria-label={children}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="flip-text-word">
            {Array.from(word).map((char, index) => {
              const normalizedIndex = charIndex++ / totalChars;
              const charDelay = together
                ? delay
                : delay + Math.sin(normalizedIndex * (Math.PI / 2)) * duration * 0.25;

              return (
                <span
                  key={`${wordIndex}-${index}`}
                  className="flip-text-char"
                  style={{
                    '--flip-duration': `${duration}s`,
                    '--flip-delay': `${charDelay}s`,
                    '--flip-iteration': loop ? 'infinite' : '1',
                  }}
                >
                  {char}
                </span>
              );
            })}
            {wordIndex < words.length - 1 && (
              <span className="flip-text-separator">{separator === ' ' ? '\u00a0' : separator}</span>
            )}
          </span>
        ))}
      </span>
    </span>
  );
}
