import type { FastifyPluginAsync } from "fastify";
import { validationError } from "../errors.js";
import { listSlots } from "../slots.js";
import { findMeetingType, listMeetingTypes, type Store } from "../store.js";

const UTC_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z$/;

function readQueryText(value: unknown, field: string): string {
  if (typeof value !== "string" || value === "") {
    throw validationError(`Параметр «${field}» обязателен`);
  }
  return value;
}

function readQueryInstant(value: unknown, field: string): number {
  const text = readQueryText(value, field);
  const ms = Date.parse(text);
  if (!UTC_INSTANT.test(text) || Number.isNaN(ms)) {
    throw validationError(
      `Параметр «${field}» должен быть датой и временем в UTC, например 2026-12-15T05:00:00Z`,
    );
  }
  return ms;
}

export const guestRoutes: FastifyPluginAsync<{ store: Store }> = async (app, { store }) => {
  app.get("/guest/meeting-types", async () => listMeetingTypes(store));
  app.get("/guest/owner", async () => ({ displayName: store.ownerDisplayName }));

  app.get<{ Querystring: Record<string, unknown> }>("/guest/slots", async (request) => {
    const query = request.query;
    const typeId = readQueryText(query.typeId, "typeId");
    const from = readQueryInstant(query.from, "from");
    const to = readQueryInstant(query.to, "to");
    const meetingType = findMeetingType(store, typeId);

    return listSlots({ duration: meetingType.duration, from, to, now: Date.now() });
  });
};
