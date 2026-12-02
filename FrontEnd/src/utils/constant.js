const apiBase = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

export const USER_API_END_POINT = `${apiBase}/user`;
export const JOB_API_END_POINT = `${apiBase}/job`;
export const APPLICATION_API_END_POINT = `${apiBase}/application`;
export const COMPANY_API_END_POINT = `${apiBase}/company`;
