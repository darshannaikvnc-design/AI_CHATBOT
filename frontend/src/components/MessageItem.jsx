import React, { useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';

/**
 * High-performance, zero-dependency Markdown parser
 * Converts standard Markdown syntax (headings, bold, tables, lists, code blocks) to beautiful JSX
 */
const renderMarkdown = (text) => {
  if (!text) return null;

  // Split content by code blocks first
  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, index) => {
    // 1. Handle Code Block
    if (part.startsWith('```')) {
      const match = part.match(/```(\w*)\n([\s\S]*?)```/);
      const language = match ? match[1] : 'code';
      const codeContent = match ? match[2].trim() : part.slice(3, -3).trim();
      
      return <CodeBlock key={index} code={codeContent} language={language} />;
    }

    // 2. Handle standard inline markdown lines
    const lines = part.split('\n');
    let isList = false;
    let listItems = [];
    let isTable = false;
    let tableRows = [];

    const parsedLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Handle table parsing
      if (line.trim().startsWith('|')) {
        isTable = true;
        const columns = line.split('|').map(c => c.trim()).filter(c => c !== '');
        
        // Skip separator lines
        if (line.includes('---')) continue;
        
        tableRows.push(columns);
        continue;
      } else if (isTable && !line.trim().startsWith('|')) {
        // Table finished, render it
        parsedLines.push(renderTable(tableRows, i));
        isTable = false;
        tableRows = [];
      }

      // Handle list parsing
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        isList = true;
        listItems.push(line.replace(/^[\*\-\s]+/, ''));
        continue;
      } else if (line.trim().match(/^\d+\.\s/)) {
        isList = true;
        listItems.push(line.replace(/^\d+\.\s+/, ''));
        continue;
      } else if (isList && !line.trim().startsWith('* ') && !line.trim().startsWith('- ') && !line.trim().match(/^\d+\.\s/)) {
        // List finished, render it
        parsedLines.push(
          <ul key={`list-${i}`} style={{ margin: '8px 0 8px 24px', listStyleType: 'disc' }}>
            {listItems.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                {parseInlineFormatting(item)}
              </li>
            ))}
          </ul>
        );
        isList = false;
        listItems = [];
      }

      // Handle headings
      if (line.startsWith('# ')) {
        parsedLines.push(<h1 key={i} style={{ fontSize: '1.6rem', fontWeight: '600', margin: '16px 0 8px' }}>{parseInlineFormatting(line.slice(2))}</h1>);
      } else if (line.startsWith('## ')) {
        parsedLines.push(<h2 key={i} style={{ fontSize: '1.3rem', fontWeight: '600', margin: '14px 0 6px' }}>{parseInlineFormatting(line.slice(3))}</h2>);
      } else if (line.startsWith('### ')) {
        parsedLines.push(<h3 key={i} style={{ fontSize: '1.1rem', fontWeight: '600', margin: '12px 0 4px' }}>{parseInlineFormatting(line.slice(4))}</h3>);
      } else if (line.trim() === '') {
        parsedLines.push(<div key={i} style={{ height: '8px' }} />);
      } else {
        parsedLines.push(
          <p key={i} style={{ margin: '4px 0 8px 0', lineHeight: '1.6', wordBreak: 'break-word' }}>
            {parseInlineFormatting(line)}
          </p>
        );
      }
    }

    // Capture dangling lists or tables
    if (isList && listItems.length > 0) {
      parsedLines.push(
        <ul key="list-dangling" style={{ margin: '8px 0 8px 24px', listStyleType: 'disc' }}>
          {listItems.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '4px' }}>
              {parseInlineFormatting(item)}
            </li>
          ))}
        </ul>
      );
    }
    if (isTable && tableRows.length > 0) {
      parsedLines.push(renderTable(tableRows, 'table-dangling'));
    }

    return <div key={index}>{parsedLines}</div>;
  });
};

/**
 * Parse Bold (**), Italics (*), and inline code (`)
 */
const parseInlineFormatting = (text) => {
  if (typeof text !== 'string') return text;

  // Split by inline code blocks `code`
  const parts = text.split(/(`[^`]+`)/g);

  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} style={{
          background: 'rgba(0,0,0,0.05)',
          color: '#d63384',
          padding: '2px 6px',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '0.9em'
        }}>
          {part.slice(1, -1)}
        </code>
      );
    }

    // Parse Bold **text**
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((subPart, subIndex) => {
      if (subPart.startsWith('**') && subPart.endsWith('**')) {
        return <strong key={`${index}-${subIndex}`} style={{ fontWeight: '700' }}>{subPart.slice(2, -2)}</strong>;
      }

      // Parse Italics *text*
      const italicParts = subPart.split(/(\*[^*]+\*)/g);
      return italicParts.map((leaf, leafIndex) => {
        if (leaf.startsWith('*') && leaf.endsWith('*')) {
          return <em key={`${index}-${subIndex}-${leafIndex}`} style={{ fontStyle: 'italic' }}>{leaf.slice(1, -1)}</em>;
        }
        return leaf;
      });
    });
  });
};

/**
 * Render Markdown table
 */
const renderTable = (rows, key) => {
  const headers = rows[0];
  const dataRows = rows.slice(1);

  return (
    <div key={key} style={{ overflowX: 'auto', margin: '14px 0' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden' }}>
        <thead>
          <tr style={{ background: 'rgba(0, 0, 0, 0.05)' }}>
            {headers.map((cell, idx) => (
              <th key={idx} style={{ padding: '10px 14px', border: '1px solid rgba(0, 0, 0, 0.08)', fontWeight: '600', textAlign: 'left' }}>
                {parseInlineFormatting(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dataRows.map((row, rowIdx) => (
            <tr key={rowIdx} style={{ background: rowIdx % 2 === 0 ? 'rgba(0,0,0,0.01)' : 'transparent' }}>
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} style={{ padding: '8px 14px', border: '1px solid rgba(0, 0, 0, 0.08)' }}>
                  {parseInlineFormatting(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/**
 * Code Block component with customized highlighting styles
 */
const CodeBlock = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      position: 'relative',
      margin: '16px 0',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    }}>
      {/* Title Bar */}
      <div style={{
        background: '#1E1E26',
        color: '#A3A3B8',
        padding: '8px 16px',
        fontSize: '0.8rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <span>{language.toUpperCase()}</span>
        <button 
          onClick={copyToClipboard}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#A3A3B8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.75rem'
          }}
        >
          {copied ? <Check size={12} style={{ color: '#C7F9CC' }} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {/* Editor Content */}
      <pre style={{
        margin: 0,
        borderRadius: 0,
        background: '#15151D',
        padding: '16px',
        fontSize: '0.85rem'
      }}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * MessageItem Master Component
 */
const MessageItem = ({ message }) => {
  const { role, content, createdAt } = message;
  const isUser = role === 'user';
  const [copied, setCopied] = useState(false);

  const copyMessage = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedTime = new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`message-container ${isUser ? 'user' : 'assistant'} animate-fade-in`} style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignSelf: isUser ? 'flex-end' : 'flex-start',
      margin: '10px 0',
      maxWidth: '85%',
      width: 'max-content'
    }}>
      {/* Avatar Block */}
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '12px',
        background: isUser 
          ? 'linear-gradient(135deg, #FFD6E0 0%, #E8D5FF 100%)' 
          : 'linear-gradient(135deg, #B8E8FC 0%, #C7F9CC 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: isUser ? '0 0 0 12px' : '0 12px 0 0',
        fontSize: '1.1rem',
        boxShadow: isUser ? '0 4px 8px rgba(255, 214, 224, 0.4)' : '0 4px 8px rgba(184, 232, 252, 0.4)',
        flexShrink: 0
      }}>
        {isUser ? '👤' : '✨'}
      </div>

      {/* Bubble Block */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div 
          className="glass-panel" 
          style={{
            padding: '14px 20px',
            borderRadius: isUser ? '20px 0 20px 20px' : '0 20px 20px 20px',
            background: isUser ? 'rgba(255, 214, 224, 0.35)' : 'var(--glass-bg)',
            color: 'var(--text-main)',
            maxWidth: '100%'
          }}
        >
          {/* Inner Content */}
          <div className="markdown-content" style={{ fontSize: '0.95rem' }}>
            {renderMarkdown(content)}
          </div>
        </div>

        {/* Footer Meta Action Bar */}
        <div style={{ 
          display: 'flex', 
          justifyContent: isUser ? 'flex-end' : 'flex-start', 
          alignItems: 'center', 
          gap: '8px', 
          padding: '0 4px',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}>
          <span>{formattedTime}</span>
          <span>•</span>
          <button 
            onClick={copyMessage}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              padding: '2px 4px',
              borderRadius: '4px'
            }}
            title="Copy message content"
          >
            {copied ? <Check size={12} style={{ color: '#C7F9CC' }} /> : <Copy size={11} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
