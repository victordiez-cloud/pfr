export type ApiUser = {
  id: number;
  name: string;
  url: string;
};

export type ApiProfileImage = {
  id: number;
  url: string;
};

export type ApiProfile = {
  id: number;
  postsNumber: number;
  followersNumber: number;
  followsNumber: number;
  addedImages: ApiProfileImage[];
  likedImages: ApiProfileImage[];
};

export type ApiFeedItem = {
  itemId: number;
  authorId: number;
  timeStamp: string;
  url: string;
  likes: string;
  conversations: string;
};

export type ApiConversation = {
  id: number;
  userId: number;
  text: string;
};

export type ApiMessage = {
  id: number;
  type: 'to' | 'from';
  text: string;
};

export type ApiMessageThread = {
  id: number;
  messages: ApiMessage[];
};
