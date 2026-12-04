export interface WebhookEventClient {
  query(
    query: string,
    values?: unknown[],
  ): Promise<{ rowCount: number | null }>;
}

export type ProviderWebhookEvent = {
  provider: string;
  eventId: string;
  eventType: string;
};

export type WebhookEventResult<T> =
  | { duplicate: true }
  | { duplicate: false; value: T };

export async function processWebhookEventOnce<T>(
  client: WebhookEventClient,
  event: ProviderWebhookEvent,
  process: (client: WebhookEventClient) => Promise<T>,
): Promise<WebhookEventResult<T>> {
  await client.query("BEGIN");

  try {
    const inserted = await client.query(
      `INSERT INTO processed_webhook_events
         (provider, provider_event_id, event_type)
       VALUES ($1, $2, $3)
       ON CONFLICT (provider, provider_event_id) DO NOTHING
       RETURNING provider_event_id`,
      [event.provider, event.eventId, event.eventType],
    );

    if (inserted.rowCount === null) {
      throw new Error("Could not confirm webhook event idempotency claim");
    }

    if (inserted.rowCount === 0) {
      await client.query("COMMIT");
      return { duplicate: true };
    }

    if (inserted.rowCount !== 1) {
      throw new Error("Unexpected webhook event claim result");
    }

    const value = await process(client);
    await client.query("COMMIT");
    return { duplicate: false, value };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}
