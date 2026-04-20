import { SiGithub, SiGitlab, SiDiscord, SiLinear } from "react-icons/si";

export const SOCIAL_PROVIDERS = {
  github: {
    name: "GitHub",
    Icon: SiGithub,
  },
  gitlab: {
    name: "GitLab",
    Icon: SiGitlab,
  },
  discord: {
    name: "Discord",
    Icon: SiDiscord,
  },
  linear: {
    name: "Linear",
    Icon: SiLinear,
  },
} as const;

export type SocialProvider = keyof typeof SOCIAL_PROVIDERS;
