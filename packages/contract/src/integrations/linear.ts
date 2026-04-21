import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

export const linearContract = c.router({
  getTeams: {
    method: "GET",
    path: "/integrations/linear/teams",
    responses: {
      200: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          key: z.string(),
          organizationName: z.string().optional(),
        }),
      ),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all Linear teams for the linked account",
  },
  getIssues: {
    method: "GET",
    path: "/integrations/linear/issues",
    responses: {
      200: z.array(
        z.object({
          id: z.string(),
          identifier: z.string(),
          title: z.string(),
          status: z.string(),
          priority: z.number(),
          createdAt: z.string(),
        }),
      ),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all Linear issues assigned to the viewer",
  },
});
