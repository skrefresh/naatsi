import { createServerFn } from "@tanstack/react-start";
import { PROVIDERS } from "./provider-catalog";
import { isCoolingDown } from "./provider-health";

export const listProviderStatus = createServerFn({ method: "GET" }).handler(async () =>
  PROVIDERS.map((provider) => ({
    id: provider.id,
    label: provider.label,
    configured: Boolean(process.env[provider.envKey]?.trim()),
    cooling: isCoolingDown(provider.id),
  })),
);
