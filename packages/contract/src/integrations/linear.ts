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
  getProjects: {
    method: "GET",
    path: "/integrations/linear/projects",
    responses: {
      200: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          state: z.string(),
          icon: z.string().optional().nullable(),
          color: z.string().optional().nullable(),
          teamIds: z.array(z.string()),
          teamNames: z.array(z.string()).optional(),
        }),
      ),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all Linear projects for the linked account",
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
          url: z.string().optional(),
          branchName: z.string().optional(),
          assignee: z
            .object({
              id: z.string(),
              name: z.string(),
              avatarUrl: z.string().nullable().optional(),
            })
            .nullable()
            .optional(),
        }),
      ),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all Linear issues assigned to the viewer",
  },
  createIssue: {
    method: "POST",
    path: "/integrations/linear/issues",
    body: z.object({
      title: z.string().min(1),
      description: z.string().optional(),
    }),
    responses: {
      201: z.object({
        id: z.string(),
        identifier: z.string(),
        title: z.string(),
        status: z.string(),
        priority: z.number(),
        createdAt: z.string(),
        assignee: z
          .object({
            id: z.string(),
            name: z.string(),
            avatarUrl: z.string().nullable().optional(),
          })
          .nullable()
          .optional(),
      }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Create a new Linear issue assigned to the current user",
  },
  updateIssueStatus: {
    method: "PATCH",
    path: "/integrations/linear/issues/:id/status",
    pathParams: z.object({ id: z.string() }),
    body: z.object({ status: z.string() }),
    responses: {
      200: z.object({ success: z.boolean() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Transition a Linear issue to a new status",
  },
  getStatuses: {
    method: "GET",
    path: "/integrations/linear/statuses",
    responses: {
      200: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          type: z.string(), // 'backlog', 'unstarted', 'started', 'completed', 'canceled'
          color: z.string(),
        }),
      ),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all available issue statuses in Linear",
  },
  getSettings: {
    method: "GET",
    path: "/integrations/linear/settings",
    responses: {
      200: z.object({
        statusMapping: z.object({
          todo: z.array(z.string()),
          inProgress: z.array(z.string()),
          done: z.array(z.string()),
        }),
        teamId: z.string().nullable().optional(),
      }),
      401: z.object({ message: z.string() }),
    },
    summary: "Get Linear integration settings for the current user",
  },
  updateSettings: {
    method: "PATCH",
    path: "/integrations/linear/settings",
    body: z.object({
      statusMapping: z.object({
        todo: z.array(z.string()),
        inProgress: z.array(z.string()),
        done: z.array(z.string()),
      }),
      teamId: z.string().nullable().optional(),
    }),
    responses: {
      200: z.object({ success: z.boolean() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Update Linear integration settings for the current user",
  },
});
