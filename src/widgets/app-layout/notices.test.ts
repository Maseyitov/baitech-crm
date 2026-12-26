import { describe, expect, it } from "vitest";
import type { Channel } from "@/entities/chat";
import type { ProjectEvent, Task } from "@/entities/site";
import { buildNotices, eventHref, unreadCount } from "./notices";

const event = (id: number, text: string, at: string, user = 2) =>
  ({ id, text, money: false, at, project: 5, user }) as ProjectEvent;
const task = (id: number, due: string, status = "todo", project: number | null = 5) =>
  ({ id, title: `T${id}`, due, status, project }) as Task;
const base = {
  channels: [] as Channel[],
  tasks: [] as Task[],
  events: [] as ProjectEvent[],
  me: 1,
  perms: ["projects.view"],
  read: { seenAt: Date.parse("2026-12-26T00:00:00Z"), ids: [] as string[] },
  today: "2026-12-26",
};

describe("уведомления", () => {
  it("новые сообщения ведут в свой чат и считаются по числу сообщений", () => {
    const list = buildNotices({
      ...base,
      channels: [
        { code: "dm:1:2", name: "Бакыт", section: "d", unread: 3, last: "Салам" },
        { code: "general", name: "Общий", section: "g", unread: 0 },
      ],
    });
    expect(list.map((n) => n.to)).toEqual(["/chats/dm%3A1%3A2"]);
    expect(unreadCount(list)).toBe(3);
  });

  it("берёт только незакрытые задачи со сроком сегодня и раньше", () => {
    const list = buildNotices({
      ...base,
      tasks: [
        task(1, "2026-12-25"),
        task(2, "2026-12-26", "todo", null),
        task(3, "2026-12-30"),
        task(4, "2026-12-01", "done"),
      ],
    });
    expect(list.map((n) => [n.title, n.tone, n.to])).toEqual([
      ["T1", "bad", "/projects/5/tasks"],
      ["T2", "warn", "/tasks/list"],
    ]);
  });

  it("не показывает свои события, старые и открытые считает прочитанными", () => {
    const list = buildNotices({
      ...base,
      read: { ...base.read, ids: ["event:3"] },
      events: [
        event(1, "Новое замечание", "2026-12-26T09:00:00Z"),
        event(2, "Новое замечание", "2026-12-26T09:00:00Z", 1),
        event(3, "Новая задача", "2026-12-26T08:00:00Z"),
        event(4, "Обновлено состояние работ", "2026-12-20T08:00:00Z"),
      ],
    });
    expect(list.map((n) => [n.id, n.unread])).toEqual([
      ["event:1", true],
      ["event:3", false],
      ["event:4", false],
    ]);
  });

  it("событие открывает вкладку по смыслу, деньги — только с правом", () => {
    const e = { text: "Новое препятствие", money: false, project: 5 };
    const pay = { text: "Поступила оплата", money: true, project: 5 };
    expect(eventHref(e, [])).toBe("/projects/5/blockers");
    expect(eventHref(pay, [])).toBe("/projects/5");
    expect(eventHref(pay, ["fin.expenses"])).toBe("/projects/5/finance");
  });
});
