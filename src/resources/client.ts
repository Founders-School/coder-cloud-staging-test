import type { Cohort, CohortFields } from "../contracts/cohort";
import type { Enrollment, EnrollmentFields } from "../contracts/enrollment";

/*
  The browser's way to the REST API. Forms save through it:

    const cohort = await api.cohorts.create({ name, startDate });

  A refusal throws ApiError, which carries the messages by field.
*/

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

export function createApiClient(send: Fetch = fetch, base = "/api") {
  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const response = await send(base + path, {
      method,
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const answer = await response.json().catch(() => null);
    if (!response.ok) {
      const error = answer?.error ?? {};
      throw new ApiError(
        response.status,
        error.code ?? "internal",
        error.message ?? "Something went wrong.",
        error.fields,
      );
    }
    return answer as T;
  }

  return {
    cohorts: {
      list: () => request<Cohort[]>("GET", "/cohorts"),
      get: (id: string) => request<Cohort>("GET", `/cohorts/${id}`),
      create: (fields: CohortFields) =>
        request<Cohort>("POST", "/cohorts", fields),
    },
    enrollments: {
      list: (cohortId: string) =>
        request<Enrollment[]>("GET", `/cohorts/${cohortId}/enrollments`),
      create: (cohortId: string, fields: EnrollmentFields) =>
        request<Enrollment>("POST", `/cohorts/${cohortId}/enrollments`, fields),
      delete: (id: string) =>
        request<{ id: string }>("DELETE", `/enrollments/${id}`),
    },
  };
}

export const api = createApiClient();
