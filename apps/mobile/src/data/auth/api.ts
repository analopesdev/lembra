export type AuthError = "invalid_email" | "wrong_code" | "too_soon" | "unavailable";

export class AuthFailure extends Error {
  constructor(readonly reason: AuthError) {
    super(reason);
    this.name = "AuthFailure";
  }
}

export interface SignedIn {
  readonly userId: string;
  readonly email: string;
  readonly name: string;
  readonly refreshToken: string | null;
}

export interface AuthApi {
  requestCode(email: string): Promise<void>;
  verify(input: { email: string; code: string; name: string; device: string }): Promise<SignedIn>;
  signOut(refreshToken: string | null): Promise<void>;
}

type Fetch = typeof fetch;

export function createAuthApi(baseUrl: () => string, web: boolean, fetcher: Fetch = fetch): AuthApi {
  async function post(
    path: string,
    body: object,
    errors: Partial<Record<number, AuthError>>,
  ): Promise<Response> {
    let response: Response;
    try {
      response = await fetcher(`${baseUrl()}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(web ? { "X-Lembra-Client": "web" } : {}) },
        ...(web ? { credentials: "include" as const } : {}),
        body: JSON.stringify(body),
      });
    } catch {
      throw new AuthFailure("unavailable");
    }
    if (!response.ok) throw new AuthFailure(errors[response.status] ?? "unavailable");
    return response;
  }
  return {
    async requestCode(email) {
      await post("/v1/auth/code", { email }, { 400: "invalid_email", 429: "too_soon" });
    },
    async verify(input) {
      const response = await post("/v1/auth/verify", input, {
        400: "wrong_code",
        401: "wrong_code",
        429: "too_soon",
      });
      const out = (await response.json()) as {
        userId: string;
        email: string;
        name: string;
        refreshToken?: string;
      };
      return { userId: out.userId, email: out.email, name: out.name, refreshToken: out.refreshToken ?? null };
    },
    async signOut(refreshToken) {
      await post("/v1/auth/signout", refreshToken ? { refreshToken } : {}, {});
    },
  };
}
