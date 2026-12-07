import type { C15tScripts } from '~/components/consent-manager/consent-providers';

import { cartIdForChannel, type ChannelCartRecord } from './cart/channel-cart';

/** Public script URL only. Credentials and production HTTP URLs are never accepted. */
export function salesPilotScriptUrl(value?: string): string | null {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value.trim());
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);

    if (url.username || url.password || url.hash || url.search) return null;
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;

    return url.href;
  } catch {
    return null;
  }
}

/** Keep BC Script Manager and its configured consent category when already installed there. */
export function withSalesPilotScript(scripts: C15tScripts, url: string | null): C15tScripts {
  if (!url || scripts.some((script) => script.src === url)) return scripts;

  return [...scripts, { id: 'sales-pilot', src: url, category: 'functionality', target: 'body' }];
}

/** Select the current channel's cart without writing or copying session credentials. */
export function salesPilotCartRef(record: ChannelCartRecord, channelId: string): string {
  return cartIdForChannel(record, channelId).cartId ?? '';
}