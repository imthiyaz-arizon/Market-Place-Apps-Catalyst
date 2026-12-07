import { Children, isValidElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ anonymous: vi.fn(), auth: vi.fn(), fetch: vi.fn() }));

vi.mock('~/auth', () => ({ getAnonymousSession: mocks.anonymous, auth: mocks.auth }));
vi.mock('~/client', () => ({ client: { fetch: mocks.fetch } }));
vi.mock('~/client/graphql', () => ({ graphql: () => ({}) }));

import { SalesPilotContext } from '~/components/sales-pilot/context';

const cartRef = '00000000-0000-4000-8000-000000000001';

async function context() {
  const result = await SalesPilotContext({ channelId: '100' });

  return Children.toArray(result.props.children).map((child) =>
    isValidElement<{ name: string; content: string }>(child) ? child.props : null,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.anonymous.mockResolvedValue(null);
  mocks.auth.mockResolvedValue(null);
});

describe('Sales Pilot private session boundary', () => {
  it('publishes only the current guest cart and makes no platform lookup', async () => {
    mocks.anonymous.mockResolvedValue({ user: { cartIds: { '100': cartRef } } });

    expect(await context()).toEqual([
      { name: 'sales-pilot:cart-ref', content: cartRef },
      { name: 'sales-pilot:customer-ref', content: '' },
    ]);
    expect(mocks.auth).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('looks up signed-in identity server-side without publishing the access token', async () => {
    mocks.auth.mockResolvedValue({ user: { cartIds: { '100': cartRef }, customerAccessToken: 'private-token' } });
    mocks.fetch.mockResolvedValue({ data: { customer: { entityId: 123 } } });
    const values = await context();

    expect(values[1]).toEqual({ name: 'sales-pilot:customer-ref', content: '123' });
    expect(JSON.stringify(values)).not.toContain('private-token');
    expect(mocks.fetch).toHaveBeenCalledWith(expect.objectContaining({ fetchOptions: { cache: 'no-store' } }));
  });

  it('does not identify an impersonator as the shopper', async () => {
    mocks.auth.mockResolvedValue({ user: { cartId: cartRef, customerAccessToken: 'private-token', impersonatorId: 'agent' } });

    expect((await context()).map((item) => item?.content)).toEqual(['', '']);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('keeps cart context when the optional customer lookup fails', async () => {
    mocks.auth.mockResolvedValue({ user: { cartId: cartRef, customerAccessToken: 'private-token' } });
    mocks.fetch.mockRejectedValue(new Error('unavailable'));

    expect((await context()).map((item) => item?.content)).toEqual([cartRef, '']);
  });

  it('clears previous identifiers after session failure instead of breaking the page', async () => {
    mocks.anonymous.mockRejectedValue(new Error('session unavailable'));

    expect((await context()).map((item) => item?.content)).toEqual(['', '']);
  });
});