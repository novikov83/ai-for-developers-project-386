import { randomUUID } from "node:crypto";
import { conflictError, notFoundError } from "./errors.js";

export type MeetingType = {
  id: string;
  name: string;
  description: string;
  duration: number;
};

export type Meeting = {
  id: string;
  typeId: string;
  start: number;
  end: number;
  guestName: string;
  guestEmail: string;
};

export type Store = {
  meetingTypes: MeetingType[];
  ownerDisplayName: string;
  meetings: Meeting[];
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
    meetings: [],
  };
}

export function isBusy(meetings: Meeting[], start: number, end: number): boolean {
  return meetings.some((meeting) => start < meeting.end && end > meeting.start);
}

export function isUpcoming(meeting: Meeting, now: number): boolean {
  return meeting.end > now;
}

export function assertNoUpcomingMeetings(store: Store, typeId: string, now: number): void {
  if (store.meetings.some((meeting) => meeting.typeId === typeId && isUpcoming(meeting, now))) {
    throw conflictError("На этот тип есть предстоящие встречи: изменить или удалить его нельзя");
  }
}

export function reserveSlot(store: Store, meeting: Omit<Meeting, "id">): Meeting {
  if (isBusy(store.meetings, meeting.start, meeting.end)) {
    throw conflictError("Слот уже занят");
  }
  const reserved = { id: randomUUID(), ...meeting };
  store.meetings.push(reserved);
  return reserved;
}

export function listUpcomingMeetings(store: Store, now: number) {
  return store.meetings
    .filter((meeting) => isUpcoming(meeting, now))
    .sort((a, b) => a.start - b.start)
    .map((meeting) => ({
      id: meeting.id,
      start: new Date(meeting.start).toISOString(),
      end: new Date(meeting.end).toISOString(),
      typeId: meeting.typeId,
      typeName: findMeetingType(store, meeting.typeId).name,
      guestName: meeting.guestName,
      guestEmail: meeting.guestEmail,
    }));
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
