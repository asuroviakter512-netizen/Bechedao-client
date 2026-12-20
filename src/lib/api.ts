
import { authClient } from "./auth-client";

interface ApiResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  (process.env.NODE_ENV === "production"
    ? "https://bechedao-server-1.onrender.com/api"
    : "http://localhost:5000/api");

const buildApiUrl = (endpoint: string) => {
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  return `${API_URL.replace(/\/+$/, "")}${normalizedEndpoint}`;
};

const parseResponse = async (
  response: Response
): Promise<ApiResponse> => {
  const text = await response.text();

  let result: ApiResponse;

  try {
    result = JSON.parse(text) as ApiResponse;
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed (${response.status}).`
    );
  }

  return result;
};

export const publicApiFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse> => {
  const response = await fetch(buildApiUrl(endpoint), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  return parseResponse(response);
};

export const apiFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse> => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Authentication required. Please login again.");
  }

  const response = await fetch(buildApiUrl(endpoint), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      Authorization: `Bearer ${data.token}`,
    },
  });

  return parseResponse(response);
};
