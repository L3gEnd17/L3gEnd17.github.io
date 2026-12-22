import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatBotSectionHref,
  formatCallbackPath,
  parseCallbackRoute,
  restoreSpaRedirect,
} from './oauthCallback';

describe('parseCallbackRoute', () => {
  it('returns null for normal portfolio and legal routes', () => {
    assert.equal(parseCallbackRoute({ pathname: '/', search: '', hash: '' }), null);
    assert.equal(parseCallbackRoute({ pathname: '/', search: '', hash: '#luca-terms' }), null);
    assert.equal(parseCallbackRoute({ pathname: '/', search: '', hash: '#syntra-privacy' }), null);
    assert.equal(parseCallbackRoute({ pathname: '/bots/luca/other', search: '', hash: '' }), null);
    assert.equal(parseCallbackRoute({ pathname: '/bots/Bad_Id/callback', search: '', hash: '' }), null);
  });

  it('parses path-based callback success routes with and without guild_id', () => {
    assert.deepEqual(
      parseCallbackRoute({
        pathname: '/bots/luca/callback',
        search: '?code=abc123&guild_id=123456789012345678&permissions=412317248576',
        hash: '',
      }),
      {
        botId: 'luca',
        status: 'success',
        error: null,
        errorDescription: null,
        guildId: '123456789012345678',
      },
    );

    assert.deepEqual(
      parseCallbackRoute({
        pathname: '/bots/SYNTRA/callback/',
        search: '',
        hash: '',
      }),
      {
        botId: 'syntra',
        status: 'success',
        error: null,
        errorDescription: null,
        guildId: null,
      },
    );
  });

  it('parses error/cancelled states and sanitizes control characters and invalid guild IDs', () => {
    const parsed = parseCallbackRoute({
      pathname: '/bots/luca/callback',
      search: '?error=access_denied&error_description=The%20user%0Acancelled%20authorization&guild_id=not-a-snowflake',
      hash: '',
    });

    assert.deepEqual(parsed, {
      botId: 'luca',
      status: 'error',
      error: 'access_denied',
      errorDescription: 'The user cancelled authorization',
      guildId: null,
    });
  });

  it('parses hash routes with query parameters before or after #', () => {
    assert.deepEqual(
      parseCallbackRoute({
        pathname: '/',
        search: '?guild_id=987654321098765432',
        hash: '#/bots/future-bot/callback',
      }),
      {
        botId: 'future-bot',
        status: 'success',
        error: null,
        errorDescription: null,
        guildId: '987654321098765432',
      },
    );

    assert.deepEqual(
      parseCallbackRoute({
        pathname: '/',
        search: '?error=old_error',
        hash: '#/bots/nova/callback?error=access_denied&error_description=Declined',
      }),
      {
        botId: 'nova',
        status: 'error',
        error: 'access_denied',
        errorDescription: 'Declined',
        guildId: null,
      },
    );

    assert.deepEqual(
      parseCallbackRoute({
        pathname: '/',
        search: '',
        hash: '#luca-callback?guild_id=123456789012345678',
      }),
      {
        botId: 'luca',
        status: 'success',
        error: null,
        errorDescription: null,
        guildId: '123456789012345678',
      },
    );
  });
});

describe('restoreSpaRedirect & path helpers', () => {
  it('restores valid GitHub Pages 404.html redirects with query and hash intact', () => {
    const search =
      '?__route=' +
      encodeURIComponent('/bots/syntra/callback') +
      '&__query=' +
      encodeURIComponent('error=access_denied&error_description=User+cancelled');
    assert.equal(
      restoreSpaRedirect({ pathname: '/', search, hash: '#ignored' }),
      '/bots/syntra/callback?error=access_denied&error_description=User+cancelled#ignored',
    );
  });

  it('rejects open-redirect or malformed __route values', () => {
    assert.equal(
      restoreSpaRedirect({ pathname: '/', search: '?__route=//evil.example/cb', hash: '' }),
      null,
    );
    assert.equal(
      restoreSpaRedirect({ pathname: '/', search: '?__route=https://evil.example', hash: '' }),
      null,
    );
    assert.equal(
      restoreSpaRedirect({ pathname: '/', search: '?__route=/bots\\luca', hash: '' }),
      null,
    );
    assert.equal(restoreSpaRedirect({ pathname: '/', search: '?guild_id=123', hash: '' }), null);
  });

  it('formats callback and showcase URLs consistently', () => {
    assert.equal(formatCallbackPath('luca'), '/bots/luca/callback');
    assert.equal(formatBotSectionHref('syntra'), '/#syntra-showcase');
  });
});
