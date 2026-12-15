import Fastify, { type FastifyServerOptions } from "fastify";
import { healthRoutes } from "./routes/health.js";
import { meetingTypesRoutes } from "./routes/meeting-types.js";

export function buildApp(options: FastifyServerOptions = {}) {
  const app = Fastify({ logger: true, ...options });

  app.register(healthRoutes);
  app.register(meetingTypesRoutes);

  return app;
}
