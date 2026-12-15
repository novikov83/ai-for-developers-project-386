import type { FastifyPluginAsync } from "fastify";

type MeetingType = {
  id: string;
  name: string;
  description: string;
  duration: number;
};

const meetingTypes: MeetingType[] = [
  {
    id: "standard",
    name: "Стандартная встреча",
    description: "Обычный разговор на 30 минут",
    duration: 30,
  },
  {
    id: "short",
    name: "Короткая встреча",
    description: "Быстрый разговор на 15 минут",
    duration: 15,
  },
].sort((a, b) => a.duration - b.duration);

export const meetingTypesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/meeting-types", async () => meetingTypes);
};
