import { unstable_rethrow } from "next/navigation";
import { cache } from "react";

import { fetchPublicSettings } from "@/features/settings/api";
import { DEFAULT_PUBLIC_SETTINGS } from "@/features/settings/defaults";
import { ApiError } from "@/lib/api/store-front";

export const fetchPublicSettingsOrDefault = cache(async () => {
  try {
    return await fetchPublicSettings();
  } catch (error) {
    unstable_rethrow(error);
    // A missing backend is expected during local builds and static generation.
    // Keep logging real API failures while allowing the documented fallback to
    // work quietly when the backend cannot be reached.
    if (!(error instanceof ApiError) || error.status !== 0) {
      console.error("Could not load public platform settings", error);
    }
    return DEFAULT_PUBLIC_SETTINGS;
  }
});
