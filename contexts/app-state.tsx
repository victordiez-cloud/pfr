import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

import { fetchConversations, fetchFeed, fetchMessages, fetchProfile, fetchUsers } from '@/services/api';
import type { ApiConversation, ApiMessage, ApiProfile, ApiUser } from '@/types/api';

export const CURRENT_USER_ID = 3;

// L'API de démo (statique) ne fournit des fils de messages que pour ces conversations
// (fichiers messages/1.json … messages/5.json). Pour les autres, on évite la requête
// afin de ne pas générer de 404, et on amorce le fil avec le texte d'aperçu.
const API_THREADS_WITH_MESSAGES = new Set([1, 2, 3, 4, 5]);

export type FeedPost = {
  itemId: number;
  authorId: number;
  timeStamp: string;
  url: string;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
};

type State = {
  status: 'loading' | 'ready' | 'error';
  error: string | null;
  users: Record<number, ApiUser>;
  profile: ApiProfile | null;
  feed: FeedPost[];
  conversations: ApiConversation[];
  threads: Record<number, ApiMessage[]>;
};

type Action =
  | {
      type: 'HYDRATE';
      users: ApiUser[];
      profile: ApiProfile;
      feed: FeedPost[];
      conversations: ApiConversation[];
    }
  | { type: 'HYDRATE_ERROR'; error: string }
  | { type: 'TOGGLE_LIKE'; itemId: number }
  | { type: 'ADD_POST'; itemId: number; url: string }
  | { type: 'SET_THREAD'; threadId: number; messages: ApiMessage[] }
  | { type: 'START_CONVERSATION'; conversationId: number; userId: number }
  | { type: 'SEND_MESSAGE'; threadId: number; messageId: number; text: string };

const initialState: State = {
  status: 'loading',
  error: null,
  users: {},
  profile: null,
  feed: [],
  conversations: [],
  threads: {},
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        status: 'ready',
        error: null,
        users: Object.fromEntries(action.users.map((user) => [user.id, user])),
        profile: action.profile,
        feed: action.feed,
        conversations: action.conversations,
      };
    case 'HYDRATE_ERROR':
      return { ...state, status: 'error', error: action.error };
    case 'TOGGLE_LIKE':
      return {
        ...state,
        feed: state.feed.map((post) =>
          post.itemId === action.itemId
            ? {
                ...post,
                likedByMe: !post.likedByMe,
                likesCount: post.likesCount + (post.likedByMe ? -1 : 1),
              }
            : post,
        ),
      };
    case 'ADD_POST': {
      const newPost: FeedPost = {
        itemId: action.itemId,
        authorId: CURRENT_USER_ID,
        timeStamp: "À l'instant",
        url: action.url,
        likesCount: 0,
        commentsCount: 0,
        likedByMe: false,
      };
      return {
        ...state,
        feed: [newPost, ...state.feed],
        profile: state.profile
          ? {
              ...state.profile,
              postsNumber: state.profile.postsNumber + 1,
              addedImages: [{ id: action.itemId, url: action.url }, ...state.profile.addedImages],
            }
          : state.profile,
      };
    }
    case 'SET_THREAD':
      return { ...state, threads: { ...state.threads, [action.threadId]: action.messages } };
    case 'START_CONVERSATION':
      if (state.conversations.some((conversation) => conversation.userId === action.userId)) {
        return state;
      }
      return {
        ...state,
        conversations: [
          { id: action.conversationId, userId: action.userId, text: 'Nouvelle conversation' },
          ...state.conversations,
        ],
        threads: { ...state.threads, [action.conversationId]: [] },
      };
    case 'SEND_MESSAGE': {
      const thread = state.threads[action.threadId] ?? [];
      const message: ApiMessage = { id: action.messageId, type: 'from', text: action.text };
      return {
        ...state,
        threads: { ...state.threads, [action.threadId]: [...thread, message] },
        conversations: state.conversations.map((conversation) =>
          conversation.id === action.threadId ? { ...conversation, text: action.text } : conversation,
        ),
      };
    }
    default:
      return state;
  }
}

type AppStateContextValue = {
  state: State;
  toggleLike: (itemId: number) => void;
  addPost: (url: string) => void;
  ensureThreadLoaded: (threadId: number) => Promise<void>;
  sendMessage: (threadId: number, text: string) => void;
  startConversation: (userId: number) => number;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchUsers(), fetchProfile(), fetchFeed(), fetchConversations()])
      .then(([users, profile, feed, conversations]) => {
        if (cancelled) return;
        // L'API contient des doublons (plusieurs conversations pour la même personne) :
        // on ne garde qu'une conversation par interlocuteur.
        const seenUsers = new Set<number>();
        const uniqueConversations = conversations.filter((conversation) => {
          if (seenUsers.has(conversation.userId)) return false;
          seenUsers.add(conversation.userId);
          return true;
        });
        dispatch({
          type: 'HYDRATE',
          users,
          profile,
          conversations: uniqueConversations,
          feed: feed.map((item) => ({
            itemId: item.itemId,
            authorId: item.authorId,
            timeStamp: item.timeStamp,
            url: item.url,
            likesCount: Number(item.likes) || 0,
            commentsCount: Number(item.conversations) || 0,
            likedByMe: false,
          })),
        });
      })
      .catch((error: Error) => {
        if (!cancelled) dispatch({ type: 'HYDRATE_ERROR', error: error.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleLike = useCallback((itemId: number) => {
    dispatch({ type: 'TOGGLE_LIKE', itemId });
  }, []);

  const addPost = useCallback(
    (url: string) => {
      const nextId = state.feed.reduce((max, post) => Math.max(max, post.itemId), 0) + 1;
      dispatch({ type: 'ADD_POST', itemId: nextId, url });
    },
    [state.feed],
  );

  const ensureThreadLoaded = useCallback(
    async (threadId: number) => {
      if (state.threads[threadId]) return;
      // Fil amorcé avec le texte d'aperçu, utilisé si l'API n'a pas de messages.
      const preview = state.conversations.find((c) => c.id === threadId)?.text;
      const seed: ApiMessage[] = preview ? [{ id: 1, type: 'to', text: preview }] : [];

      if (!API_THREADS_WITH_MESSAGES.has(threadId)) {
        dispatch({ type: 'SET_THREAD', threadId, messages: seed });
        return;
      }
      try {
        const thread = await fetchMessages(threadId);
        dispatch({ type: 'SET_THREAD', threadId, messages: thread.messages });
      } catch {
        dispatch({ type: 'SET_THREAD', threadId, messages: seed });
      }
    },
    [state.threads, state.conversations],
  );

  const sendMessage = useCallback((threadId: number, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch({ type: 'SEND_MESSAGE', threadId, messageId: Date.now(), text: trimmed });
  }, []);

  const startConversation = useCallback(
    (userId: number) => {
      const existing = state.conversations.find((conversation) => conversation.userId === userId);
      if (existing) return existing.id;
      const nextId = state.conversations.reduce((max, conversation) => Math.max(max, conversation.id), 0) + 1;
      dispatch({ type: 'START_CONVERSATION', conversationId: nextId, userId });
      return nextId;
    },
    [state.conversations],
  );

  const value = useMemo(
    () => ({ state, toggleLike, addPost, ensureThreadLoaded, sendMessage, startConversation }),
    [state, toggleLike, addPost, ensureThreadLoaded, sendMessage, startConversation],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within an AppStateProvider');
  return context;
}
