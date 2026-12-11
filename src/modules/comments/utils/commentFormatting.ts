/**
 * Replaces URL protocol prefixes (`https://`, `http://`) with `LINK: ` when rendering comments.
 * The raw text is stored as-is in the database.
 */
export function formatCommentBody(body: string): string {
  return body.replace(/https?:\/\//gi, 'LINK: ');
}

export function formatCommentTimestamp(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatCommentCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(count);
}
