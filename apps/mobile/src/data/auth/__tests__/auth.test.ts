import { AuthFailure, createAuthApi } from "../api";
import { createSession } from "../session";

const reply = (status: number, body: object = {}) =>
  ({ ok: status < 300, status, json: async () => body }) as Response;

const signed = { userId: "u1", email: "a@b.com", name: "Ana", refreshToken: "r1" };

function memory() {
  const box: { value: string | null } = { value: null };
  return {
    box,
    read: async () => box.value,
    write: async (v: string | null) => {
      box.value = v;
    },
  };
}

describe("cliente de autenticação", () => {
  it.each([
    [400, "invalid_email"],
    [429, "too_soon"],
    [500, "unavailable"],
  ] as const)("pedir código com %s vira %s", async (status, reason) => {
    const api = createAuthApi(
      () => "http://api",
      false,
      async () => reply(status),
    );
    await expect(api.requestCode("a@b.com")).rejects.toMatchObject({ reason });
  });

  it("sem rede vira indisponível", async () => {
    const api = createAuthApi(
      () => "http://api",
      false,
      async () => Promise.reject(new Error("offline")),
    );
    await expect(api.requestCode("a@b.com")).rejects.toBeInstanceOf(AuthFailure);
  });

  it("na web envia o cabeçalho e os cookies", async () => {
    const fetcher = jest.fn(async () => reply(202));
    await createAuthApi(() => "http://api", true, fetcher).requestCode("a@b.com");
    expect(fetcher).toHaveBeenCalledWith(
      "http://api/v1/auth/code",
      expect.objectContaining({
        credentials: "include",
        headers: expect.objectContaining({ "X-Lembra-Client": "web" }),
      }),
    );
  });

  it("entra, guarda a sessão, restaura e sai apagando mesmo sem rede", async () => {
    const storage = memory();
    const api = {
      requestCode: jest.fn(),
      verify: jest.fn(async () => signed),
      signOut: jest.fn(async () => Promise.reject(new Error("offline"))),
    };
    const first = createSession(api, storage);
    await first.verify({ email: "a@b.com", code: "123456", name: "Ana", device: "x" });
    expect(first.current()).toEqual({ userId: "u1", email: "a@b.com", name: "Ana" });

    const second = createSession(api, storage);
    await second.load();
    expect(second.current()?.email).toBe("a@b.com");
    await second.signOut();
    expect(second.current()).toBeNull();
    expect(storage.box.value).toBeNull();
    expect(api.signOut).toHaveBeenCalledWith("r1");
  });

  it("conteúdo guardado inválido é ignorado", async () => {
    const storage = memory();
    storage.box.value = "lixo";
    const session = createSession(
      createAuthApi(() => "", false),
      storage,
    );
    await session.load();
    expect(session.current()).toBeNull();
  });
});
