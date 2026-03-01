import { apiClient } from "./client";
import type {
  PaginatedResponse,
  MutationResponse,
  ApiAdminUser,
  CreateUserRequest,
  UpdateUserRequest,
  UsersParams,
} from "./types";

export async function getUsers(
  params?: UsersParams,
): Promise<PaginatedResponse<ApiAdminUser>> {
  return apiClient.get<PaginatedResponse<ApiAdminUser>>(
    "/users",
    params as Record<string, unknown>,
  );
}

export async function getUser(
  id: number,
): Promise<{ data: ApiAdminUser; message: string }> {
  return apiClient.get<{ data: ApiAdminUser; message: string }>(`/users/${id}`);
}

export async function createUser(
  data: CreateUserRequest,
): Promise<MutationResponse> {
  return apiClient.post<MutationResponse>("/users", data);
}

export async function updateUser(
  id: number,
  data: UpdateUserRequest,
): Promise<MutationResponse> {
  return apiClient.put<MutationResponse>(`/users/${id}`, data);
}

export async function deleteUser(id: number): Promise<MutationResponse> {
  return apiClient.delete<MutationResponse>(`/users/${id}`);
}
