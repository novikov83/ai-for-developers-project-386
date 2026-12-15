import type { FastifyPluginAsync } from "fastify";
import { listMeetingTypes, type Store } from "../store.js";

export const guestRoutes: FastifyPluginAsync<{ store: Store }> = async (app, { store }) => {
  app.get("/guest/meeting-types", async () => listMeetingTypes(store));
  app.get("/guest/owner", async () => ({ displayName: store.ownerDisplayName }));
};
