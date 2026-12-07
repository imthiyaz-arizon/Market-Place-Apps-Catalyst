import { describe, expect, it } from 'vitest';

import { salesPilotCartRef, salesPilotScriptUrl, withSalesPilotScript } from './sales-pilot';

const scriptUrl = 'https://sales-pilot.example/bridge/storefronts/example/sales-pilot.js';
const firstCart = '00000000-0000-4000-8000-000000000001';
const secondCart = '00000000-0000-4000-8000-000000000002';

describe('Sales Pilot storefront integration', () => {
  it('is disabled when not configured and accepts HTTPS or local development URLs', () => {
    expect(salesPilotScriptUrl()).toBeNull();
    expect(salesPilotScriptUrl('')).toBeNull();
    expect(salesPilotScriptUrl(scriptUrl)).toBe(scriptUrl);
    expect(salesPilotScriptUrl('http://localhost:3005/widget.js')).toBe('http://localhost:3005/widget.js');
  });

  it('rejects insecure remote URLs, credentials, query strings and invalid schemes', () => {
    for (const url of ['http://remote.example/widget.js', 'https://user:secret@example.com/a.js', `${scriptUrl}?token=secret`, `${scriptUrl}#secret`, 'javascript:alert(1)', 'invalid']) {
      expect(salesPilotScriptUrl(url)).toBeNull();
    }
  });

  it('loads through existing functionality consent and does not mutate BC scripts', () => {
    const scripts = [{ id: 'existing', src: 'https://example.com/other.js', category: 'marketing' as const }];
    const result = withSalesPilotScript(scripts, scriptUrl);

    expect(result).toHaveLength(2);
    expect(result[1]).toMatchObject({ src: scriptUrl, category: 'functionality', target: 'body' });
    expect(scripts).toHaveLength(1);
    expect(withSalesPilotScript(scripts, null)).toBe(scripts);
  });

  it('does not load a second copy when Script Manager already supplies the URL', () => {
    const scripts = [{ id: 'bc-script', src: scriptUrl, category: 'functionality' as const }];

    expect(withSalesPilotScript(scripts, scriptUrl)).toBe(scripts);
  });

  it('selects only the current channel cart and does not expose credentials', () => {
    const record = { cartIds: { '100': firstCart, '200': secondCart }, customerAccessToken: 'private' };

    expect(salesPilotCartRef(record, '100')).toBe(firstCart);
    expect(salesPilotCartRef(record, '200')).toBe(secondCart);
    expect(salesPilotCartRef(record, '300')).toBe('');
    expect(record.cartIds['100']).toBe(firstCart);
  });

  it('supports existing single-cart sessions and clears context when no cart exists', () => {
    expect(salesPilotCartRef({ cartId: firstCart }, '100')).toBe(firstCart);
    expect(salesPilotCartRef({}, '100')).toBe('');
    expect(salesPilotCartRef({ cartId: firstCart, cartIds: {} }, '100')).toBe('');
  });
});