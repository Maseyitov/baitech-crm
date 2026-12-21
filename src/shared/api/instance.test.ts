import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { api, isApiUrl } from "./instance";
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

  it("sends the token only to the API host", async () => {
    let seen: string | null = "unset";
    // Чужой хост разрешает CORS с заголовком Authorization: если бы токен ушёл, мы бы его увидели.
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Authorization, Accept-Language",
    };
    server.use(
      http.options("https://evil.example/steal", () => new HttpResponse(null, { headers: cors })),
      http.get("https://evil.example/steal", ({ request }) => {
        seen = request.headers.get("Authorization");
        return HttpResponse.json({}, { headers: cors });
      }),
    );
    setTokens({ access: "fresh", refresh: "good" });
    await api.get("https://evil.example/steal");
    expect(seen).toBeNull();
    expect((await api.get("/me/")).data.id).toBe(1);
  });
});

describe("isApiUrl", () => {
  it("accepts relative paths and the API host, rejects other hosts", () => {
    expect(isApiUrl("/me/")).toBe(true);
    expect(isApiUrl("projects/1/")).toBe(true);
    expect(isApiUrl("http://localhost:3000/api/v1/files/a/1/file/")).toBe(true);
    expect(isApiUrl("https://evil.example/x")).toBe(false);
    expect(isApiUrl("//evil.example/x")).toBe(false);
  });
});
