import type { FastifyPluginAsync } from "fastify";
import { validationError } from "../errors.js";
import {
  assertNoUpcomingMeetings,
  createMeetingTypeId,
  findMeetingType,
  listMeetingTypes,
  listUpcomingMeetings,
  type MeetingType,
  type Store,
} from "../store.js";

const MIN_DURATION = 15;
const MAX_DURATION = 480;

type MeetingTypeFields = Omit<MeetingType, "id">;

function readBody(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError("Тело запроса должно быть объектом");
  }
  return body as Record<string, unknown>;
}

function readText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw validationError(`Поле «${field}» обязательно`);
  }
  return value.trim();
}

function readDuration(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < MIN_DURATION ||
    value > MAX_DURATION
  ) {
    throw validationError(
      `Длительность должна быть целым числом от ${MIN_DURATION} до ${MAX_DURATION} минут`,
    );
  }
  return value;
}

function parseMeetingTypeFields(body: unknown): MeetingTypeFields {
  const data = readBody(body);
  return {
    name: readText(data.name, "название"),
    description: readText(data.description, "описание"),
    duration: readDuration(data.duration),
  };
}

function parseMeetingTypePatch(body: unknown): Partial<MeetingTypeFields> {
  const data = readBody(body);
  const patch: Partial<MeetingTypeFields> = {};
  if (data.name !== undefined) {
    patch.name = readText(data.name, "название");
  }
  if (data.description !== undefined) {
    patch.description = readText(data.description, "описание");
  }
  if (data.duration !== undefined) {
    patch.duration = readDuration(data.duration);
  }
  return patch;
}

function parseDisplayName(body: unknown): string {
  return readText(readBody(body).displayName, "отображаемое имя");
}

export const ownerRoutes: FastifyPluginAsync<{ store: Store }> = async (app, { store }) => {
  app.get("/owner/meeting-types", async () => listMeetingTypes(store));

  app.post("/owner/meeting-types", async (request, reply) => {
    const meetingType = { id: createMeetingTypeId(), ...parseMeetingTypeFields(request.body) };
    store.meetingTypes.push(meetingType);
    return reply.code(201).send(meetingType);
  });

  app.get("/owner/meetings", async () => listUpcomingMeetings(store, Date.now()));

  app.get("/owner/settings", async () => ({ displayName: store.ownerDisplayName }));

  app.put("/owner/settings", async (request) => {
    store.ownerDisplayName = parseDisplayName(request.body);
    return { displayName: store.ownerDisplayName };
  });

  app.patch<{ Params: { id: string } }>("/owner/meeting-types/:id", async (request) => {
    const meetingType = findMeetingType(store, request.params.id);
    const patch = parseMeetingTypePatch(request.body);
    assertNoUpcomingMeetings(store, meetingType.id, Date.now());
    Object.assign(meetingType, patch);
    return meetingType;
  });

  app.delete<{ Params: { id: string } }>("/owner/meeting-types/:id", async (request, reply) => {
    const meetingType = findMeetingType(store, request.params.id);
    assertNoUpcomingMeetings(store, meetingType.id, Date.now());
    store.meetingTypes.splice(store.meetingTypes.indexOf(meetingType), 1);
    return reply.code(204).send();
  });
};
