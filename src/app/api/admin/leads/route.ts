import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAuthenticated } from "@/lib/auth";
import { readSpamLeads } from "@/lib/spam-leads";
import type { Lead } from "@/lib/types";

const leadsPath = path.join(process.cwd(), "data", "leads.json");

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const kind = new URL(request.url).searchParams.get("kind");
  if (kind === "spam") {
    return NextResponse.json([...readSpamLeads()].reverse());
  }

  if (!fs.existsSync(leadsPath)) {
    return NextResponse.json([]);
  }

  const leads: Lead[] = JSON.parse(fs.readFileSync(leadsPath, "utf-8"));
  return NextResponse.json(leads.reverse());
}
