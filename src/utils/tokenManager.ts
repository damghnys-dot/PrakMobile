import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const JWT_TOKEN_KEY = "trio_jwt_access_token";

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(JWT_TOKEN_KEY, token);
    }
    return;
  }
  await SecureStore.setItemAsync(JWT_TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem(JWT_TOKEN_KEY);
    }
    return null;
  }
  return SecureStore.getItemAsync(JWT_TOKEN_KEY);
}

export async function deleteToken(): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(JWT_TOKEN_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
}
