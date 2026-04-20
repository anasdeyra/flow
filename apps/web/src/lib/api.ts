import { initQueryClient } from "@ts-rest/react-query";
import { contract } from "@flow/contract";
import { env } from "@flow/env";

export const api = initQueryClient(contract, {
  baseUrl: `${env.VITE_API_BASE_URL}/api`,
  baseHeaders: {
    Authorization: () => {
      const token = localStorage.getItem("flow_auth_token");
      return token ? `Bearer ${token}` : "";
    },
  },
});
