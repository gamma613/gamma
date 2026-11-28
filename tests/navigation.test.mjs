import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldStartNavigationProgress } from '../src/lib/navigation.ts';

test('shouldStartNavigationProgress returns true for different internal paths or queries', () => {
  assert.equal(shouldStartNavigationProgress('/music/based', 'https://gamma613.ca/music'), true);
  assert.equal(shouldStartNavigationProgress('/music?type=mix', 'https://gamma613.ca/music'), true);
  assert.equal(
    shouldStartNavigationProgress('https://gamma613.ca/playlist', 'https://gamma613.ca/music'),
    true
  );
  assert.equal(
    shouldStartNavigationProgress(
      { pathname: '/music/based', query: { ref: 'tile' } },
      'https://gamma613.ca/music'
    ),
    true
  );
});

test('shouldStartNavigationProgress returns false for same route or hash-only links', () => {
  assert.equal(shouldStartNavigationProgress('/music', 'https://gamma613.ca/music'), false);
  assert.equal(shouldStartNavigationProgress('/music#top', 'https://gamma613.ca/music'), false);
  assert.equal(shouldStartNavigationProgress('#section', 'https://gamma613.ca/music/based'), false);
  assert.equal(
    shouldStartNavigationProgress('/music?sort=date', 'https://gamma613.ca/music?sort=date'),
    false
  );
  assert.equal(
    shouldStartNavigationProgress({ hash: 'tracklist' }, 'https://gamma613.ca/music/based'),
    false
  );
});

test('shouldStartNavigationProgress returns false for external URLs and non-HTTP schemes', () => {
  assert.equal(
    shouldStartNavigationProgress('https://example.com/music', 'https://gamma613.ca/music'),
    false
  );
  assert.equal(
    shouldStartNavigationProgress('mailto:hello@gamma613.ca', 'https://gamma613.ca/music'),
    false
  );
  assert.equal(
    shouldStartNavigationProgress('tel:+15551234567', 'https://gamma613.ca/music'),
    false
  );
  assert.equal(shouldStartNavigationProgress('', 'https://gamma613.ca/music'), false);
});
