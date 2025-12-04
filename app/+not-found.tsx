// app/+not-found.tsx
import { Link, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View style={styles.container}>
        <Text style={styles.title}>404</Text>
        <Text style={styles.subtitle}>Halaman tidak ditemukan</Text>
        <Link href="/" asChild>
          <Button mode="contained" style={styles.button}>
            Kembali ke Home
          </Button>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 72,
    fontWeight: "bold",
    color: "#6200ee",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: "#666",
    marginBottom: 32,
  },
  button: {
    paddingHorizontal: 24,
  },
});
