import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeDiscordPermissions } from './discordPermissions';

function recomputeBitfield(bits: number[]): string {
  return bits.reduce((acc, bit) => acc | (1n << BigInt(bit)), 0n).toString(10);
}

test('decodes Luca permission integer accurately with exact roundtrip', () => {
  const result = decodeDiscordPermissions('412317248576');
  assert.equal(result.valid, true);
  assert.equal(result.hasAdministrator, false);

  const flags = result.permissions.map((p) => p.flag);
  assert.deepEqual(flags, [
    'ADD_REACTIONS',
    'VIEW_CHANNEL',
    'SEND_MESSAGES',
    'MANAGE_MESSAGES',
    'EMBED_LINKS',
    'ATTACH_FILES',
    'READ_MESSAGE_HISTORY',
    'USE_EXTERNAL_EMOJIS',
    'USE_EXTERNAL_STICKERS',
    'SEND_MESSAGES_IN_THREADS',
  ]);
  assert.equal(
    recomputeBitfield(result.permissions.map((p) => p.bit)),
    '412317248576',
  );
  assert.ok(result.grouped.length >= 2);
});

test('decodes §YNTRA permission integer accurately with exact roundtrip', () => {
  const result = decodeDiscordPermissions('1374658489568');
  assert.equal(result.valid, true);
  assert.equal(result.hasAdministrator, false);

  const flags = result.permissions.map((p) => p.flag);
  assert.deepEqual(flags, [
    'MANAGE_GUILD',
    'ADD_REACTIONS',
    'VIEW_AUDIT_LOG',
    'VIEW_CHANNEL',
    'SEND_MESSAGES',
    'MANAGE_MESSAGES',
    'EMBED_LINKS',
    'ATTACH_FILES',
    'READ_MESSAGE_HISTORY',
    'MENTION_EVERYONE',
    'USE_EXTERNAL_EMOJIS',
    'MANAGE_ROLES',
    'SEND_MESSAGES_IN_THREADS',
    'MODERATE_MEMBERS',
  ]);
  assert.equal(
    recomputeBitfield(result.permissions.map((p) => p.bit)),
    '1374658489568',
  );
  assert.equal(result.grouped.length, 3);
});

test('handles Administrator flag, zero, unknown future bits, and invalid input', () => {
  const admin = decodeDiscordPermissions('8');
  assert.equal(admin.valid, true);
  assert.equal(admin.hasAdministrator, true);
  assert.equal(admin.permissions[0].flag, 'ADMINISTRATOR');

  const zero = decodeDiscordPermissions('0');
  assert.equal(zero.valid, true);
  assert.equal(zero.permissions.length, 0);

  const future = decodeDiscordPermissions((1n << 55n).toString());
  assert.equal(future.valid, true);
  assert.equal(future.permissions[0].category, 'Other');
  assert.equal(future.permissions[0].bit, 55);

  const invalid = decodeDiscordPermissions('not-a-number');
  assert.equal(invalid.valid, false);
  assert.equal(invalid.permissions.length, 0);
});
