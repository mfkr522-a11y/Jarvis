import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '../../lib/store';

interface Props {
  searchQuery: string;
}

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function ConversationList({ searchQuery }: Props) {
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const conversations = useAppStore((s) => s.conversations);
  const activeId = useAppStore((s) => s.activeId);
  const streamingConversationId = useAppStore((s) =>
    s.streamState.isStreaming ? s.streamState.conversationId : null,
  );
  const selectConversation = useAppStore((s) => s.selectConversation);
  const deleteConversation = useAppStore((s) => s.deleteConversation);
  const renameConversation = useAppStore((s) => s.renameConversation);

  const startRename = (id: string, title: string) => {
    setEditingId(id);
    setTitleDraft(title);
  };

  const finishRename = (id: string) => {
    renameConversation(id, titleDraft);
    setEditingId(null);
  };

  const filtered = searchQuery
    ? conversations.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : conversations;

  if (filtered.length === 0) {
    return (
      <div className="px-3 py-8 text-center text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
        {searchQuery ? 'No matching chats' : 'No conversations yet'}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 py-1">
      {filtered.map((conv) => {
        const isActive = conv.id === activeId;
        const isStreaming = conv.id === streamingConversationId;
        return (
          <div
            key={conv.id}
            className="group flex items-center rounded-lg cursor-pointer transition-colors"
            style={{
              background: isActive ? 'var(--color-bg-tertiary)' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.background = 'var(--color-bg-secondary)';
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.background = 'transparent';
            }}
          >
            {editingId === conv.id ? (
              <input
                autoFocus
                value={titleDraft}
                maxLength={80}
                onChange={(event) => setTitleDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') finishRename(conv.id);
                  if (event.key === 'Escape') setEditingId(null);
                }}
                aria-label="Rename conversation"
                className="min-w-0 flex-1 mx-2 my-2 rounded px-2 py-1 text-sm outline-none"
                style={{
                  background: 'var(--color-bg-primary)',
                  border: '1px solid var(--color-accent)',
                  color: 'var(--color-text)',
                }}
              />
            ) : (
              <button
                onClick={() => {
                  selectConversation(conv.id);
                  navigate('/');
                }}
                className="flex-1 text-left px-3 py-2 min-w-0 cursor-pointer"
              >
                <div
                  className="text-sm truncate"
                  style={{
                    color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  {conv.title}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
                  {formatRelativeTime(conv.updatedAt)}
                </div>
              </button>
            )}
            {editingId === conv.id ? (
              <>
                <button
                  onClick={() => finishRename(conv.id)}
                  aria-label="Save conversation title"
                  title="Save title"
                  className="p-1.5 rounded cursor-pointer"
                  style={{ color: 'var(--color-success)' }}
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  aria-label="Cancel renaming conversation"
                  title="Cancel"
                  className="p-1.5 mr-1 rounded cursor-pointer"
                  style={{ color: 'var(--color-text-tertiary)' }}
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <button
                onClick={() => startRename(conv.id, conv.title)}
                aria-label={`Rename ${conv.title}`}
                title="Rename conversation"
                className="p-1.5 rounded cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--color-text-tertiary)' }}
              >
                <Pencil size={13} />
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteConversation(conv.id);
              }}
              disabled={isStreaming}
              className="p-1.5 mr-1 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
              style={{ color: 'var(--color-text-tertiary)' }}
              onMouseEnter={(e) => {
                if (!isStreaming) e.currentTarget.style.color = 'var(--color-error)';
              }}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
              title={
                isStreaming
                  ? 'Stop generating before deleting this conversation'
                  : 'Delete conversation'
              }
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
