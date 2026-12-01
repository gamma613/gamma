export function hasDistinctArtist(artist?: string | null): boolean {
  return Boolean(artist && artist.toLowerCase() !== 'gamma');
}
