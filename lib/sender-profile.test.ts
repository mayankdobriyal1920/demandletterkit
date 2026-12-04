import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearSenderProfile,
  loadSenderProfile,
  saveSenderProfile,
  SENDER_PROFILE_KEY,
} from "@/lib/sender-profile";
import { emptyParty } from "@/lib/letter/types";
import { createMemoryStorage } from "../tests/memory-storage";

let storage: Storage;

beforeEach(() => {
  storage = createMemoryStorage();
  vi.stubGlobal("window", { localStorage: storage });
});

afterEach(() => {
  vi.unstubAllGlobals();
  storage.clear();
});

describe("local sender profile", () => {
  it("saves and loads sender details from browser storage", () => {
    const sender = { ...emptyParty(), name: "Jordan Lee", city: "Madison" };

    saveSenderProfile(sender);

    expect(loadSenderProfile()).toEqual(sender);
    expect(storage.getItem(SENDER_PROFILE_KEY)).toContain("Jordan Lee");
  });

  it("returns null when no profile has been saved", () => {
    expect(loadSenderProfile()).toBeNull();
  });

  it("reports invalid stored profiles without deleting them", () => {
    storage.setItem(SENDER_PROFILE_KEY, "{invalid");

    expect(() => loadSenderProfile()).toThrow("not valid JSON");
    expect(storage.getItem(SENDER_PROFILE_KEY)).toBe("{invalid");
  });

  it("clears the saved profile", () => {
    saveSenderProfile({ ...emptyParty(), name: "Jordan Lee" });

    clearSenderProfile();

    expect(loadSenderProfile()).toBeNull();
  });
});
