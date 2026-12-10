export type CommentStatus = 'pending' | 'approved' | 'hidden' | 'rejected';
export type CommentModerationAction = 'approve' | 'hide' | 'show' | 'delete';

export interface MediaComment {
  id: string;
  mediaSlug: string;
  body: string;
  timestampSeconds: number | null;
  status: CommentStatus;
  createdAt: number;
  userId: string;
  authorName: string;
}

export interface CommentIntent {
  slug: string;
  title?: string;
  timestampSeconds: number | null;
  source: 'header' | 'page';
}
