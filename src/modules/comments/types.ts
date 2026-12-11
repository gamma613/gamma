/** Moderation lifecycle state for a track comment. */
export type CommentStatus =
  /** Publicly visible */
  | 'approved'
  /** Hidden from visibility */
  | 'hidden'
  /** Awaiting approval */
  | 'pending'
  /** deleted */
  | 'rejected'
  /** Removed by author */
  | 'removed';
export type CommentModerationAction = 'approve' | 'hide' | 'show' | 'remove' | 'delete';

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
