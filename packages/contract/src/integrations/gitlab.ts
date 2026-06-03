import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

const MRForReviewSchema = z.object({
  id: z.number(),
  iid: z.number(),
  title: z.string(),
  projectId: z.number(),
  projectName: z.string(),
  webUrl: z.string(),
  authorName: z.string(),
  authorAvatarUrl: z.string().nullable(),
  createdAt: z.string(),
  pipelineStatus: z.string().nullable(),
  labels: z.array(z.string()),
  hasConflicts: z.boolean(),
  userNotesCount: z.number(),
  upvotes: z.number(),
  isDraft: z.boolean(),
  isApproved: z.boolean(),
  hasUnresolvedThreads: z.boolean(),
  sourceBranch: z.string(),
  targetBranch: z.string(),
});

const ProjectSchema = z.object({
  id: z.number(),
  name: z.string(),
  nameWithNamespace: z.string(),
  defaultBranch: z.string().nullable(),
  lastActivityAt: z.string().nullable(),
});

const BranchSchema = z.object({
  name: z.string(),
  isDefault: z.boolean(),
});

const IssueGitLinkSchema = z.object({
  id: z.number(),
  linearIssueId: z.string(),
  gitlabProjectId: z.number(),
  gitlabMrIid: z.number(),
  branchName: z.string(),
  mrWebUrl: z.string().optional(),
  mrStatus: z.string().optional(),
  pipelineStatus: z.string().nullable().optional(),
});

export const gitlabContract = c.router({
  getMRsForReview: {
    method: "GET",
    path: "/integrations/gitlab/mrs/review",
    responses: {
      200: z.array(MRForReviewSchema),
      401: z.object({ message: z.string() }),
    },
    summary: "Get GitLab MRs where the current user is a reviewer",
  },
  getMRDiff: {
    method: "GET",
    path: "/integrations/gitlab/mrs/:projectId/:mrIid/diff",
    pathParams: z.object({
      projectId: z.coerce.number(),
      mrIid: z.coerce.number(),
    }),
    responses: {
      200: z.object({ diff: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Get the diff for a specific MR",
  },
  getProjects: {
    method: "GET",
    path: "/integrations/gitlab/projects",
    responses: {
      200: z.array(ProjectSchema),
      401: z.object({ message: z.string() }),
    },
    summary: "List GitLab projects accessible to the current user",
  },
  getBranches: {
    method: "GET",
    path: "/integrations/gitlab/projects/:projectId/branches",
    pathParams: z.object({
      projectId: z.coerce.number(),
    }),
    responses: {
      200: z.array(BranchSchema),
      401: z.object({ message: z.string() }),
    },
    summary: "List branches for a GitLab project",
  },
  createDraftMR: {
    method: "POST",
    path: "/integrations/gitlab/mrs",
    body: z.object({
      projectId: z.number(),
      sourceBranch: z.string(),
      title: z.string(),
      description: z.string(),
      linearIssueId: z.string(),
    }),
    responses: {
      201: z.object({
        mrIid: z.number(),
        webUrl: z.string(),
        branchName: z.string(),
      }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Create a Draft MR and save the issue-MR link",
  },
  approveMR: {
    method: "POST",
    path: "/integrations/gitlab/mrs/:projectId/:mrIid/approve",
    pathParams: z.object({
      projectId: z.coerce.number(),
      mrIid: z.coerce.number(),
    }),
    body: z.object({}),
    responses: {
      200: z.object({ success: z.boolean() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Approve a GitLab MR",
  },
  requestChangesMR: {
    method: "POST",
    path: "/integrations/gitlab/mrs/:projectId/:mrIid/changes",
    pathParams: z.object({
      projectId: z.coerce.number(),
      mrIid: z.coerce.number(),
    }),
    body: z.object({ comment: z.string() }),
    responses: {
      200: z.object({ success: z.boolean() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Request changes on a GitLab MR with a comment",
  },
  getIssueLinks: {
    method: "GET",
    path: "/integrations/gitlab/issue-links",
    responses: {
      200: z.array(IssueGitLinkSchema),
      401: z.object({ message: z.string() }),
    },
    summary: "Get all Linear issue → GitLab MR links for the current user",
  },
  getSettings: {
    method: "GET",
    path: "/integrations/gitlab/settings",
    responses: {
      200: z.any(),
      401: z.object({ message: z.string() }),
    },
    summary: "Get GitLab integration settings",
  },
  updateSettings: {
    method: "PUT",
    path: "/integrations/gitlab/settings",
    body: z.any(),
    responses: {
      200: z.object({ success: z.boolean() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Update GitLab integration settings",
  },
});
