import "server-only";

import { Prisma } from "@prisma/client";

import { RETIRED_PATHS } from "@/data/retired-paths";
import { prisma } from "@/lib/prisma";

/** Where a missing page moved to, or null when it is a genuine 404. */
export async function getRedirectTarget(path: string): Promise<string | null> {
  try {
    const row = await prisma.slugRedirect.findUnique({
      where: { fromPath: path },
      select: { toPath: true },
    });
    if (row) return row.toPath;
  } catch (error) {
    // P2021: the table arrives with an admin migration, which may run after
    // this app is deployed. The list in code still works without it.
    const missingTable =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2021";
    if (!missingTable) console.error("[redirects] lookup failed", path, error);
  }
  return RETIRED_PATHS[path] ?? null;
}
