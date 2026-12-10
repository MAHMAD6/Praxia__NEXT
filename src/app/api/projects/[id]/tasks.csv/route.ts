import Papa from "papaparse";

import { requireUser } from "@/lib/auth/session";
import { getProject, getTasks } from "@/lib/data";
import { isLate, TASK_STATUS_LABEL, today } from "@/lib/labels";

export async function GET(_: Request, ctx: RouteContext<"/api/projects/[id]/tasks.csv">) {
  await requireUser();
  const { id } = await ctx.params;
  const project = await getProject(id);
  if (!project) return new Response("Not found", { status: 404 });
  const tasks = await getTasks(id);
  const now = today();
  const csv = Papa.unparse(
    tasks.map((t) => ({
      "Project ID": project.code,
      Project: project.name,
      Phase: t.phase,
      Task: t.name,
      Milestone: t.isMilestone ? "Yes" : "No",
      Owner: t.owner ?? "",
      "Start date": t.startDate ?? "",
      "Due date": t.dueDate ?? "",
      Status: TASK_STATUS_LABEL[t.status],
      "Progress (%)": t.progress,
      Weight: t.weight,
      Late: isLate(t, now) ? "Yes" : "No",
    })),
    // Spreadsheet apps run formulas found in CSV cells; escape leading formula characters.
    { quotes: true, escapeFormulae: true },
  );
  const name = `${project.code}-tasks-${now}.csv`;
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
