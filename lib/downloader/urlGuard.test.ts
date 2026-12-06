import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectPlatform,
  extractYouTubeVideoId,
  isPrivateOrReservedIp,
  sanitizeDownloadFilename,
  validateDownloadOptions,
  validateUrlSyntax,
} from './urlGuard';

test('isPrivateOrReservedIp blocks loopback, RFC1918, metadata, and IPv6 private ranges', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIp('172.16.4.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.100'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('142.250.190.46'), false);
});

test('validateUrlSyntax rejects non-http, flag injection, credentials, and local hosts', () => {
  assert.equal(validateUrlSyntax('file:///etc/passwd').ok, false);
  assert.equal(validateUrlSyntax('javascript:alert(1)').ok, false);
  assert.equal(validateUrlSyntax('--exec=id').ok, false);
  assert.equal(validateUrlSyntax('https://user:pass@example.com/v').ok, false);
  assert.equal(validateUrlSyntax('http://localhost:3000/secret').ok, false);
  assert.equal(validateUrlSyntax('http://169.254.169.254/latest/meta-data/').ok, false);
  assert.equal(validateUrlSyntax('http://metadata.google.internal/computeMetadata/v1/').ok, false);

  const good = validateUrlSyntax('https://www.youtube.com/watch?v=jNQXAC9IVRw');
  assert.equal(good.ok, true);
});

test('detectPlatform and extractYouTubeVideoId identify major platforms cleanly', () => {
  const yt = detectPlatform(new URL('https://www.youtube.com/watch?v=jNQXAC9IVRw'));
  assert.equal(yt.platform, 'YouTube');
  assert.equal(yt.isYouTube, true);
  assert.equal(
    extractYouTubeVideoId(new URL('https://youtu.be/jNQXAC9IVRw')),
    'jNQXAC9IVRw',
  );

  assert.equal(
    detectPlatform(new URL('https://vimeo.com/123456789')).platform,
    'Vimeo',
  );
  assert.equal(
    detectPlatform(new URL('https://soundcloud.com/artist/track')).platform,
    'SoundCloud',
  );
  const direct = detectPlatform(new URL('https://example.com/video/clip.mp4'));
  assert.equal(direct.platform, 'Direct Media');
  assert.equal(direct.isDirectFile, true);
});

test('sanitizeDownloadFilename strips traversal and illegal chars', () => {
  assert.equal(
    sanitizeDownloadFilename('../../etc/passwd: "bad"', 'mp4'),
    '. . etc passwd bad.mp4',
  );
  assert.equal(sanitizeDownloadFilename('Me at the zoo', 'mp3'), 'Me at the zoo.mp3');
});

test('validateDownloadOptions enforces strict mediaType and quality allowlists', () => {
  assert.equal(validateDownloadOptions('video', '1080p').ok, true);
  assert.equal(validateDownloadOptions('audio', 'mp3').ok, true);
  assert.equal(validateDownloadOptions('video', 'mp3').ok, false);
  assert.equal(validateDownloadOptions('audio', '1080p').ok, false);
  assert.equal(validateDownloadOptions('video', 'best;rm -rf /').ok, false);
});
