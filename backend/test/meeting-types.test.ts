import { afterAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

const app = buildApp({ logger: false });

afterAll(() => app.close());

describe("GET /meeting-types", () => {
  it("returns the default meeting types sorted by duration", async () => {
    const response = await app.inject({ method: "GET", url: "/meeting-types" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([
      {
        id: "short",
        name: "Короткая встреча",
        description: "Быстрый разговор на 15 минут",
        duration: 15,
      },
      {
        id: "standard",
        name: "Стандартная встреча",
        description: "Обычный разговор на 30 минут",
        duration: 30,
      },
    ]);
  });
});
