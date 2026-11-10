import fs from "fs";
import path from "path";
import type { SpamLead } from "@/lib/types";

const spamPath = path.join(process.cwd(), "data", "leads-spam.json");
const MAX_SPAM_LEADS = 500;

export function appendSpamLead(entry: SpamLead): void {
  const dir = path.dirname(spamPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let list: SpamLead[] = [];
  if (fs.existsSync(spamPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(spamPath, "utf-8"));
      if (Array.isArray(raw)) list = raw as SpamLead[];
    } catch {
      list = [];
    }
  }

  list.push(entry);
  if (list.length > MAX_SPAM_LEADS) {
    list = list.slice(list.length - MAX_SPAM_LEADS);
  }

  fs.writeFileSync(spamPath, JSON.stringify(list, null, 2) + "\n");
}

export function readSpamLeads(): SpamLead[] {
  if (!fs.existsSync(spamPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(spamPath, "utf-8"));
    return Array.isArray(raw) ? (raw as SpamLead[]) : [];
  } catch {
    return [];
  }
}
