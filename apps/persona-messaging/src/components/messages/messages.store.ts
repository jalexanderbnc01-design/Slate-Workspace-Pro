import { useState, useEffect, useCallback } from 'react';
import { Person, Message, MediaItem } from './messages.types';
import { INITIAL_PEOPLE_DATA } from './messages.data';

const STORAGE_KEY = 'signal_messages_state_v10';

export function useMessagesStore() {
  const [people, setPeople] = useState<Person[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.people) && parsed.people.length > 0 && parsed.people[0].name) {
          return parsed.people;
        }
      }
    } catch (e) {
      console.warn('Failed to load messages from localStorage', e);
    }
    return INITIAL_PEOPLE_DATA;
  });

  const [activeId, setActiveId] = useState<string>('avery');
  const [folderFilter, setFolderFilter] = useState<'all' | 'friends' | 'work' | 'groups' | 'archived'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'online'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(true);
  const [currentRailTab, setCurrentRailTab] = useState<'messages' | 'calls' | 'ai' | 'contacts' | 'settings'>('messages');
  const [dnd, setDnd] = useState<boolean>(false);
  const [lightboxMedia, setLightboxMedia] = useState<MediaItem | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);

  // Persist to local storage whenever people change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ people, dnd }));
    } catch (e) {
      console.warn('Failed to save messages state', e);
    }
  }, [people, dnd]);

  const activePerson = people.find((p) => p.id === activeId) || people[0];

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, unread: 0 } : p))
    );
  }, []);

  const sendMessage = useCallback(
    (text: string, mediaFiles?: MediaItem[]) => {
      if (!text.trim() && (!mediaFiles || mediaFiles.length === 0)) return;

      const newMsg: Message = {
        id: Date.now(),
        mine: true,
        text: text.trim(),
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        status: 'sent',
        media: mediaFiles && mediaFiles.length > 0 ? mediaFiles : undefined,
        replyToId: replyingTo?.id,
        replyToText: replyingTo?.text,
        replyToSender: replyingTo?.mine ? 'You' : activePerson.name
      };

      setPeople((prev) =>
        prev.map((p) => {
          if (p.id !== activeId) return p;
          return {
            ...p,
            last: 'Now',
            messages: [...p.messages, newMsg]
          };
        })
      );

      setReplyingTo(null);

      // If active conversation is PERSONA AI, generate AI response
      if (activePerson.isAI) {
        setIsAiGenerating(true);
        setTimeout(() => {
          const aiReply: Message = {
            id: Date.now() + 1,
            mine: false,
            isAI: true,
            text: `I received your signal: "${text.trim()}". I am analyzing the data context. Is there anything specific you would like me to synthesize or code?`,
            time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
            status: 'read'
          };
          setPeople((prev) =>
            prev.map((p) => {
              if (p.id !== activeId) return p;
              return {
                ...p,
                last: 'Now',
                messages: [...p.messages, aiReply]
              };
            })
          );
          setIsAiGenerating(false);
        }, 1000);
      }
    },
    [activeId, activePerson, replyingTo]
  );

  const toggleReaction = useCallback((msgId: number | string, emoji: string) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== activeId) return p;
        return {
          ...p,
          messages: p.messages.map((m) => {
            if (m.id !== msgId) return m;
            const currentReactions = m.reactions || {};
            const count = currentReactions[emoji] || 0;
            const newReactions = { ...currentReactions };
            if (count > 0) {
              delete newReactions[emoji];
            } else {
              newReactions[emoji] = 1;
            }
            return {
              ...m,
              reactions: Object.keys(newReactions).length > 0 ? newReactions : undefined
            };
          })
        };
      })
    );
  }, [activeId]);

  const togglePinMessage = useCallback((msgId: number | string) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== activeId) return p;
        return {
          ...p,
          messages: p.messages.map((m) => (m.id === msgId ? { ...m, pinned: !m.pinned } : m))
        };
      })
    );
  }, [activeId]);

  const deleteMessage = useCallback((msgId: number | string) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== activeId) return p;
        return {
          ...p,
          messages: p.messages.filter((m) => m.id !== msgId)
        };
      })
    );
  }, [activeId]);

  const updateDraft = useCallback((draftText: string) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === activeId ? { ...p, draft: draftText } : p))
    );
  }, [activeId]);

  return {
    people,
    setPeople,
    activeId,
    activePerson,
    folderFilter,
    setFolderFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    isInfoOpen,
    setIsInfoOpen,
    currentRailTab,
    setCurrentRailTab,
    dnd,
    setDnd,
    lightboxMedia,
    setLightboxMedia,
    replyingTo,
    setReplyingTo,
    isAiGenerating,
    selectConversation,
    sendMessage,
    toggleReaction,
    togglePinMessage,
    deleteMessage,
    updateDraft
  };
}
