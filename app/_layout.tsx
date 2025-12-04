// app/_layout.tsx
import { Stack, useRouter, useSegments } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Provider as PaperProvider } from "react-native-paper";
import authService from "../src/services/authService";

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkAuth = useCallback(async () => {
    try {
      const loggedIn = await authService.isLoggedIn();
      setIsLoggedIn(loggedIn);
      return loggedIn;
    } catch (error) {
      console.error("Auth check error:", error);
      setIsLoggedIn(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial auth check
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Handle navigation based on auth state
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    console.log("Auth State:", {
      isLoggedIn,
      segments,
      inAuthGroup,
      inTabsGroup,
    });

    if (!isLoggedIn && !inAuthGroup) {
      // Not logged in and not in auth pages -> redirect to login
      console.log("Redirecting to login");
      router.replace("/(auth)/login");
    } else if (isLoggedIn && inAuthGroup) {
      // Logged in but still in auth pages -> redirect to home
      console.log("Redirecting to home");
      router.replace("/(tabs)");
    }
  }, [isLoggedIn, segments, isLoading]);

  // Re-check auth periodically (every 2 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isLoading) {
        checkAuth();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading, checkAuth]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
