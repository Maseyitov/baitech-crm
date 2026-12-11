import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { api } from "./instance";
import { clearTokens, setTokens, tokenStore } from "./tokens";

const URL = "http://localhost:3000/api/v1";
let refreshCalls = 0;

const server = setupServer(
  http.get(`${URL}/me/`, ({ request }) =>
    request.headers.get("Authorization") === "Bearer fresh"
      ? HttpResponse.json({ id: 1 })
      : HttpResponse.json({ code: "token_not_valid" }, { status: 401 }),
  ),
  http.post(`${URL}/auth/refresh/`, async ({ request }) => {
    refreshCalls++;
    const { refresh } = (await request.json()) as { refresh: string };
    return refresh === "good"
      ? HttpResponse.json({ access: "fresh", refresh: "good2" })
      : HttpResponse.json({ code: "token_not_valid" }, { status: 401 });
  }),
);

beforeAll(() => server.listen());
beforeEach(() => {
  refreshCalls = 0;
  clearTokens();
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("api token refresh", () => {
  it("refreshes once for parallel 401s, rotates both tokens and retries", async () => {
    setTokens({ access: "expired", refresh: "good" });
    const results = await Promise.all([api.get("/me/"), api.get("/me/"), api.get("/me/")]);
    expect(results.map((r) => r.data.id)).toEqual([1, 1, 1]);
    expect(refreshCalls).toBe(1);
    expect(tokenStore.getState()).toEqual({ access: "fresh", refresh: "good2" });
    expect(localStorage.getItem("refresh")).toBe("good2");
  });

  it("logs out when refresh is rejected", async () => {
    setTokens({ access: "expired", refresh: "dead" });
    await expect(api.get("/me/")).rejects.toMatchObject({ response: { status: 401 } });
    expect(tokenStore.getState()).toEqual({ access: null, refresh: null });
  });

  it("does not try to refresh a failed login", async () => {
    server.use(
      http.post(`${URL}/auth/login/`, () => HttpResponse.json({ detail: "x" }, { status: 401 })),
    );
    setTokens({ access: "a", refresh: "good" });
    await expect(api.post("/auth/login/", {})).rejects.toBeTruthy();
    expect(refreshCalls).toBe(0);
  });
});
