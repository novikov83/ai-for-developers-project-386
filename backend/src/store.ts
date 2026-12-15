import { randomUUID } from "node:crypto";
import { notFoundError } from "./errors.js";

export type MeetingType = {
  id: string;
  name: string;
  description: string;
  duration: number;
};

export type Store = {
  meetingTypes: MeetingType[];
  ownerDisplayName: string;
};

export const DEFAULT_OWNER_DISPLAY_NAME = "Владелец календаря";

export function createStore(): Store {
  return {
    meetingTypes: [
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
    ],
    ownerDisplayName: DEFAULT_OWNER_DISPLAY_NAME,
  };
}

export function listMeetingTypes(store: Store): MeetingType[] {
  return [...store.meetingTypes].sort((a, b) => a.duration - b.duration);
}

export function createMeetingTypeId(): string {
  return randomUUID();
}

export function findMeetingType(store: Store, id: string): MeetingType {
  const meetingType = store.meetingTypes.find((type) => type.id === id);
  if (!meetingType) {
    throw notFoundError("Тип встречи не найден");
  }
  return meetingType;
}
