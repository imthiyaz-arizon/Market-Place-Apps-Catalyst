import { auth, getAnonymousSession } from '~/auth';
import { client } from '~/client';
import { graphql } from '~/client/graphql';
import { salesPilotCartRef } from '~/lib/sales-pilot';

const SalesPilotCustomerQuery = graphql(`
  query SalesPilotCustomerQuery {
    customer {
      entityId
    }
  }
`);

/** Transient shopper context only; never an authentication or pricing authority. */
export async function SalesPilotContext({ channelId }: { channelId: string }) {
  try {
    const anonymous = await getAnonymousSession();
    const session = anonymous ? null : await auth();
    const user = anonymous?.user ?? session?.user;
    const impersonating = Boolean(session?.user?.impersonatorId);
    const cartRef = impersonating ? '' : salesPilotCartRef(user ?? {}, channelId);
    let customerRef = '';
    const customerAccessToken = session?.user?.customerAccessToken;

    if (!impersonating && customerAccessToken) {
      try {
        const { data } = await client.fetch({
          document: SalesPilotCustomerQuery,
          customerAccessToken,
          fetchOptions: { cache: 'no-store' },
        });

        customerRef = data.customer ? String(data.customer.entityId) : '';
      } catch {
        // Customer context is optional; its failure must not break the storefront.
      }
    }

    return (
      <>
        <meta content={cartRef} name="sales-pilot:cart-ref" />
        <meta content={customerRef} name="sales-pilot:customer-ref" />
      </>
    );
  } catch {
    // Clear old context on a failed refresh without changing native cart behavior.
    return (
      <>
        <meta content="" name="sales-pilot:cart-ref" />
        <meta content="" name="sales-pilot:customer-ref" />
      </>
    );
  }
}