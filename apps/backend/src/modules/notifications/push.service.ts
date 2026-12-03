import * as webPush from "web-push";

import { env } from "../../config/env.js";

// Initialize VAPID credentials once when this module loads.
webPush.setVapidDetails(
  env.VAPID_SUBJECT,
  env.VAPID_PUBLIC_KEY,
  env.VAPID_PRIVATE_KEY,
);

export { webPush };