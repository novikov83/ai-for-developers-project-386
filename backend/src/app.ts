import Fastify, { type FastifyError, type FastifyServerOptions } from "fastify";
import { ApiError } from "./errors.js";
import { healthRoutes } from "./routes/health.js";
import { guestRoutes } from "./routes/guest.js";
import { ownerRoutes } from "./routes/owner.js";
import { createStore } from "./store.js";

export function buildApp(options: FastifyServerOptions = {}) {
  const app = Fastify({ logger: true, ...options });
  const store = createStore();

  app.setErrorHandler((error: FastifyError | ApiError, _request, reply) => {
    if (error instanceof ApiError) {
      return reply.code(error.statusCode).send({ code: error.code, message: error.message });
    }
    if (error.statusCode !== undefined && error.statusCode < 500) {
      return reply
        .code(error.statusCode)
        .send({ code: "VALIDATION_ERROR", message: "Некорректный запрос" });
    }
    return reply.code(500).send({ code: "INTERNAL_ERROR", message: "Внутренняя ошибка сервера" });
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({ code: "NOT_FOUND", message: "Маршрут не найден" });
  });

  app.register(healthRoutes);
  app.register(ownerRoutes, { store });
  app.register(guestRoutes, { store });

  return app;
}
