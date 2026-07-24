import type {
  ApiConversation,
  ApiFeedItem,
  ApiMessageThread,
  ApiProfile,
  ApiUser,
} from '@/types/api';

const API_BASE = 'https://packtpublishing.github.io/Simplifying-State-Management-in-React-Native';

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}/${path}`);
  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function fetchUsers() {
  return getJson<ApiUser[]>('users.json');
}

export function fetchProfile() {
  return getJson<ApiProfile>('john_doe.json');
}

export function fetchFeed() {
  return getJson<ApiFeedItem[]>('home.json');
}

export function fetchConversations() {
  return getJson<ApiConversation[]>('conversations.json');
}

export function fetchMessages(threadId: number) {
  return getJson<ApiMessageThread>(`messages/${threadId}.json`);
}
