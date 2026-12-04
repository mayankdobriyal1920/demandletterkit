import { describe, expect, it, vi } from "vitest";
import {
  processWebhookEventOnce,
  type WebhookEventClient,
} from "./webhook-events";

const event = {
  provider: "paddle",
  eventId: "evt_123",
  eventType: "transaction.completed",
};

function createClient() {
  const processedEvents = new Set<string>();
  let pendingEventId: string | null = null;
  const query = vi.fn(
    async (statement: string, values?: unknown[]) => {
      if (statement === "BEGIN") {
        pendingEventId = null;
        return { rowCount: null };
      }

      if (statement.includes("INSERT INTO processed_webhook_events")) {
        const eventId = values?.[1];
        if (typeof eventId !== "string") {
          throw new Error("Missing provider event ID in test query");
        }
        if (processedEvents.has(eventId)) return { rowCount: 0 };
        pendingEventId = eventId;
        return { rowCount: 1 };
      }

      if (statement === "COMMIT") {
        if (pendingEventId) processedEvents.add(pendingEventId);
        pendingEventId = null;
        return { rowCount: null };
      }

      if (statement === "ROLLBACK") {
        pendingEventId = null;
        return { rowCount: null };
      }

      return { rowCount: 1 };
    },
  );

  return { client: { query } satisfies WebhookEventClient, query };
}

describe("processWebhookEventOnce", () => {
  it("processes a provider event only once", async () => {
    const { client, query } = createClient();
    const process = vi.fn(async (transaction: WebhookEventClient) => {
      await transaction.query("INSERT INTO licenses");
      return "license-created";
    });

    const first = await processWebhookEventOnce(client, event, process);
    const retry = await processWebhookEventOnce(client, event, process);

    expect(first).toEqual({ duplicate: false, value: "license-created" });
    expect(retry).toEqual({ duplicate: true });
    expect(process).toHaveBeenCalledOnce();
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO processed_webhook_events"),
      ["paddle", "evt_123", "transaction.completed"],
    );
  });

  it("rolls back the event claim when processing fails", async () => {
    const { client, query } = createClient();
    const process = vi.fn(async () => {
      throw new Error("license insert failed");
    });

    await expect(
      processWebhookEventOnce(client, event, process),
    ).rejects.toThrow("license insert failed");

    const retry = await processWebhookEventOnce(client, event, async () => "retried");

    expect(retry).toEqual({ duplicate: false, value: "retried" });
    expect(query).toHaveBeenCalledWith("ROLLBACK");
  });
});
