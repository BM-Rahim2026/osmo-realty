import { initBotId } from "botid/client/core";

// Must match checkBotId() in app/api/enquiry/route.ts, or every enquiry looks like a bot.
initBotId({ protect: [{ path: "/api/enquiry", method: "POST", advancedOptions: { checkLevel: "basic" } }] });
