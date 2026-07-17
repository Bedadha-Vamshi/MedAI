import React, { useEffect, useState, useRef } from 'react';
import {
  getChatHistory,
  sendChatMessage,
  renameConversation,
  pinConversation,
  deleteConversation,
  clearAllHistory,
  submitMessageFeedback
} from '../services/aiService';
import VoiceRecorder from '../components/VoiceRecorder';
import VoicePlayer from '../components/VoicePlayer';
import SuggestionChips from '../components/SuggestionChips';
import { Send, Pin, Trash2, Edit2, Check, X, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';

const AIChatPage = () => {
  const [history, setHistory] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState('');
  const [feedbackMsgId, setFeedbackMsgId] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  const messagesEndRef = useRef(null);

  const fetchHistory = async (autoSelect = false) => {
    try {
      const res = await getChatHistory();
      setHistory(res.data);
      if (autoSelect && res.data.length > 0 && !currentChat) {
        setCurrentChat(res.data[0]);
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchHistory(true);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    setInputText('');
    setLoading(true);

    try {
      const convId = currentChat ? currentChat.id : null;
      const res = await sendChatMessage(text.trim(), convId);
      setCurrentChat(res.data);
      fetchHistory(false);
    } catch (err) {
      alert('Error sending message');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChat = (chat) => {
    setCurrentChat(chat);
  };

  const handleNewChat = () => {
    setCurrentChat(null);
  };

  const handlePin = async (id, isPinned, e) => {
    e.stopPropagation();
    try {
      await pinConversation(id, !isPinned);
      fetchHistory(false);
      if (currentChat && currentChat.id === id) {
        setCurrentChat((prev) => ({ ...prev, pinned: !isPinned }));
      }
    } catch (err) {}
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this conversation history?')) return;
    try {
      await deleteConversation(id);
      if (currentChat && currentChat.id === id) {
        setCurrentChat(null);
      }
      fetchHistory(true);
    } catch (err) {}
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all conversation history? This cannot be undone.')) return;
    try {
      await clearAllHistory();
      setCurrentChat(null);
      setHistory([]);
    } catch (err) {}
  };

  const startRename = (chat, e) => {
    e.stopPropagation();
    setRenamingId(chat.id);
    setRenameText(chat.title);
  };

  const saveRename = async (e) => {
    e.stopPropagation();
    if (!renameText.trim()) return;
    try {
      await renameConversation(renamingId, renameText.trim());
      setRenamingId(null);
      fetchHistory(false);
      if (currentChat && currentChat.id === renamingId) {
        setCurrentChat((prev) => ({ ...prev, title: renameText.trim() }));
      }
    } catch (err) {}
  };

  const handleFeedback = async (msgId, rating) => {
    try {
      await submitMessageFeedback(msgId, rating);
      // Reload message feed locally to reflect state
      if (currentChat) {
        const updatedMsgs = currentChat.messages.map((m) =>
          m.id === msgId ? { ...m, rating } : m
        );
        setCurrentChat((prev) => ({ ...prev, messages: updatedMsgs }));
      }
      if (rating === 'DISLIKE') {
        setFeedbackMsgId(msgId);
        setFeedbackText('');
      }
    } catch (err) {}
  };

  const submitTextFeedback = async () => {
    if (!feedbackText.trim()) return;
    try {
      await submitMessageFeedback(feedbackMsgId, 'DISLIKE', feedbackText.trim());
      setFeedbackMsgId(null);
    } catch (err) {}
  };

  return (
    <div className="ai-chat-container">
      {/* Sidebar history */}
      <div className="ai-sidebar">
        <div className="ai-sidebar-header">
          <button className="w-full py-3 bg-brand-500 text-white font-bold rounded-2xl hover:bg-brand-600 transition-all flex items-center justify-center gap-2" onClick={handleNewChat}>
            + New Chat
          </button>
        </div>

        <div className="ai-history-list">
          {history.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem', marginTop: '2rem' }}>No conversations yet.</p>
          ) : (
            history.map((chat) => (
              <div
                key={chat.id}
                className={`history-item ${currentChat && currentChat.id === chat.id ? 'active' : ''}`}
                onClick={() => handleSelectChat(chat)}
              >
                <div className="history-title-wrap">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  {renamingId === chat.id ? (
                    <input
                      type="text"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={saveRename}
                      onKeyDown={(e) => e.key === 'Enter' && saveRename(e)}
                      autoFocus
                      style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: '0.85rem', padding: '0.1rem 0.2rem', width: '100%' }}
                    />
                  ) : (
                    <span className="title">{chat.title}</span>
                  )}
                </div>

                <div className="history-actions">
                  <button className="btn" title="Pin / Unpin" onClick={(e) => handlePin(chat.id, chat.pinned, e)}>
                    <Pin className={`w-3.5 h-3.5 ${chat.pinned ? 'text-blue-500 fill-blue-500' : 'text-slate-400'}`} />
                  </button>
                  <button className="btn" title="Rename" onClick={(e) => startRename(chat, e)}>
                    <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button className="btn" title="Delete" onClick={(e) => handleDelete(chat.id, e)}>
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button className="w-full py-2 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/10 text-xs font-semibold" onClick={handleClearAll}>
              Clear History
            </button>
          </div>
        )}
      </div>

      {/* Main chat viewport */}
      <div className="ai-main-chat">
        <div className="chat-messages-viewport">
          {!currentChat && !loading && (
            <div style={{ margin: 'auto', textAlign: 'center', maxWidth: '600px', padding: '2rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#f8fafc', marginBottom: '1rem' }}>PharmaCare AI Assistant</h2>
              <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                Ask me about medicine search, dosage information, side effects, order tracking, prescription checks, or drug-to-drug interactions.
              </p>
            </div>
          )}

          {currentChat &&
            currentChat.messages.map((msg) => {
              const isAi = msg.sender === 'AI';
              return (
                <div key={msg.id} className={`chat-bubble-wrapper ${isAi ? 'ai' : 'user'}`}>
                  <div className="chat-avatar">{isAi ? '🤖' : '👤'}</div>
                  <div>
                    <div className="chat-bubble">
                      <p style={{ whiteSpace: 'pre-line', margin: 0 }}>{msg.content}</p>
                    </div>

                    {isAi && (
                      <div className="chat-msg-footer">
                        <VoicePlayer text={msg.content} />
                        <div className="feedback-buttons">
                          <ThumbsUp
                            className={`w-3.5 h-3.5 feedback-btn ${msg.rating === 'LIKE' ? 'active' : ''}`}
                            onClick={() => handleFeedback(msg.id, 'LIKE')}
                          />
                          <ThumbsDown
                            className={`w-3.5 h-3.5 feedback-btn ${msg.rating === 'DISLIKE' ? 'active' : ''}`}
                            onClick={() => handleFeedback(msg.id, 'DISLIKE')}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

          {loading && (
            <div className="chat-bubble-wrapper ai">
              <div className="chat-avatar">🤖</div>
              <div className="chat-bubble">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips & Inputs */}
        <div className="ai-chat-input-area">
          <div style={{ marginBottom: '0.75rem' }}>
            <SuggestionChips onSelect={(text) => handleSend(text)} />
          </div>

          <div className="input-container-box">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything about medicines, orders, or prescriptions..."
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={loading}
            />
            <VoiceRecorder onTranscript={(text) => setInputText(text)} disabled={loading} />
            <button className="action-btn-circle" onClick={() => handleSend()} disabled={loading || !inputText.trim()} style={{ background: '#3b82f6', color: 'white' }}>
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dislike Feedback Modal */}
      {feedbackMsgId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content glassmorphism-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Submit Feedback</h3>
              <button className="close-btn" onClick={() => setFeedbackMsgId(null)}>&times;</button>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '0.5rem 0' }}>Help us improve! What was wrong with this answer?</p>
            <textarea
              className="medical-input"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="e.g. Incorrect dosage details, wrong interaction warnings..."
              rows={3}
              style={{ marginTop: '0.5rem' }}
            />
            <div className="form-actions" style={{ marginTop: '1.5rem' }}>
              <button className="btn-secondary" onClick={() => setFeedbackMsgId(null)}>Cancel</button>
              <button className="btn-primary" onClick={submitTextFeedback} disabled={!feedbackText.trim()}>Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatPage;
