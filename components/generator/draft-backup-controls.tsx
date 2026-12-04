"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  exportDraftJson,
  importDraftJson,
  loadDraftList,
  MAX_LOCAL_DRAFTS,
  type Draft,
} from "@/lib/drafts";
import { downloadFile } from "@/lib/export/download";
import {
  activateDraft,
  flushDraft,
  readDraftSnapshot,
  useDraftState,
} from "@/lib/use-draft";

const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

type BackupNotice = {
  tone: "error" | "info" | "success";
  message: string;
};

export function DraftBackupControls() {
  const { draft } = useDraftState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<BackupNotice | null>(null);

  function exportBackup() {
    flushDraft();
    const currentDraft = readDraftSnapshot().draft;
    if (!currentDraft) {
      setNotice({ tone: "error", message: "There is no draft to back up yet." });
      return;
    }

    const date = new Date().toISOString().slice(0, 10);
    downloadFile(
      `legalletterhub-draft-${date}.json`,
      "application/json;charset=utf-8",
      [exportDraftJson(currentDraft)],
    );
    setNotice({
      tone: "success",
      message: "Backup download started. Keep the file somewhere private.",
    });
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setNotice(null);
    if (file.size > MAX_BACKUP_BYTES) {
      setNotice({
        tone: "error",
        message: "Choose a JSON backup no larger than 5 MB.",
      });
      return;
    }

    let raw: string;
    try {
      raw = await file.text();
    } catch {
      setNotice({
        tone: "error",
        message: "The selected file could not be read.",
      });
      return;
    }

    const imported = importDraftJson(raw);
    if (!imported) {
      setNotice({
        tone: "error",
        message:
          "This file is not a valid LegalLetterHub draft backup. Your current draft was not changed.",
      });
      return;
    }

    flushDraft();
    if (readDraftSnapshot().status === "error") {
      setNotice({
        tone: "error",
        message:
          "The current draft could not be saved, so the backup was not imported.",
      });
      return;
    }

    let savedDrafts: Draft[];
    try {
      savedDrafts = loadDraftList();
    } catch {
      setNotice({
        tone: "error",
        message:
          "The saved draft list could not be read, so the backup was not imported.",
      });
      return;
    }

    const alreadySaved = savedDrafts.some((saved) => saved.id === imported.id);
    if (!alreadySaved && savedDrafts.length >= MAX_LOCAL_DRAFTS) {
      setNotice({
        tone: "error",
        message: `This browser already has ${MAX_LOCAL_DRAFTS} drafts. Delete one before importing another.`,
      });
      return;
    }

    if (
      alreadySaved &&
      !window.confirm(
        "A saved draft with this backup ID already exists. Replace that saved copy and open the imported backup? Other drafts will be kept.",
      )
    ) {
      setNotice({
        tone: "info",
        message: "Import canceled. Your saved drafts were not changed.",
      });
      return;
    }

    if (!activateDraft(imported)) {
      setNotice({
        tone: "error",
        message:
          "The backup was read, but this browser could not save it. Check browser storage; it may not survive a refresh.",
      });
      return;
    }

    setNotice({
      tone: "success",
      message: "Backup imported and opened. Other saved drafts were kept.",
    });
  }

  return (
    <details className="mt-4 rounded-2xl border border-ink/10 bg-white/45 p-4 backdrop-blur-md">
      <summary className="cursor-pointer text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal">
        Back up or restore a draft
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        A JSON backup contains the names, contact details, and dispute facts in
        this draft. It is not encrypted. Store it privately. Importing a valid
        backup adds it to the saved list and opens it. If that backup ID already
        exists, you can confirm replacing that saved copy. Neither action
        uploads it.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={exportBackup}
          disabled={!draft}
        >
          <Download aria-hidden="true" className="size-4" />
          Download JSON backup
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload aria-hidden="true" className="size-4" />
          Import JSON backup
        </Button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Select a LegalLetterHub draft backup"
        className="sr-only"
        onChange={importBackup}
      />
      {notice ? (
        <Alert
          className="mt-3"
          tone={notice.tone}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.message}
        </Alert>
      ) : null}
    </details>
  );
}
