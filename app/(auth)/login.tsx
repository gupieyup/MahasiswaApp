// app/(auth)/login.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Button, Snackbar, Text, TextInput } from "react-native-paper";
import authService from "../../src/services/authService";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "error" as "error" | "success",
  });

  const shakeAnimation = new Animated.Value(0);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const showSnackbar = (
    message: string,
    type: "error" | "success" = "error"
  ) => {
    setSnackbar({ visible: true, message, type });
  };

  const hideSnackbar = () => {
    setSnackbar({ ...snackbar, visible: false });
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleLogin = async () => {
    // Validation
    if (!email.trim() || !password.trim()) {
      showSnackbar("Mohon isi email dan password Anda");
      shake();
      return;
    }

    if (!validateEmail(email)) {
      showSnackbar("Email yang Anda masukkan tidak valid");
      shake();
      return;
    }

    if (password.length < 6) {
      showSnackbar("Password harus minimal 6 karakter");
      shake();
      return;
    }

    setLoading(true);
    const result = await authService.login(email, password);

    if (result.success) {
      showSnackbar("Login berhasil! Selamat datang 🎉", "success");
      setTimeout(() => {
        setLoading(false);
        router.replace("/(tabs)");
      }, 1000);
    } else {
      setLoading(false);

      // Parse Firebase error messages
      let errorMessage = "Terjadi kesalahan. Silakan coba lagi";

      if (result.error) {
        const errorString = result.error.toLowerCase();

        if (
          errorString.includes("invalid-credential") ||
          errorString.includes("wrong-password") ||
          errorString.includes("user-not-found") ||
          errorString.includes("invalid-email")
        ) {
          errorMessage =
            "Email atau password yang Anda masukkan salah. Periksa kembali dan coba lagi";
        } else if (
          errorString.includes("network") ||
          errorString.includes("timeout")
        ) {
          errorMessage =
            "Koneksi internet bermasalah. Pastikan Anda terhubung ke internet";
        } else if (errorString.includes("too-many-requests")) {
          errorMessage =
            "Terlalu banyak percobaan login. Tunggu beberapa saat dan coba lagi";
        } else if (errorString.includes("user-disabled")) {
          errorMessage = "Akun ini telah dinonaktifkan. Hubungi administrator";
        } else if (errorString.includes("email-not-verified")) {
          errorMessage =
            "Email Anda belum diverifikasi. Periksa inbox email Anda";
        }
      }

      showSnackbar(errorMessage);
      shake();
    }
  };

  const goToRegister = () => {
    router.push("/(auth)/register");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="school" size={64} color="#fff" />
          </View>
          <Text style={styles.title}>Selamat Datang</Text>
          <Text style={styles.subtitle}>Masuk untuk melanjutkan</Text>
        </View>

        <Animated.View
          style={[
            styles.formContainer,
            { transform: [{ translateX: shakeAnimation }] },
          ]}
        >
          <View style={styles.form}>
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
              disabled={loading}
              left={<TextInput.Icon icon="email-outline" />}
              outlineColor="#e0e0e0"
              activeOutlineColor="#667eea"
              theme={{
                colors: {
                  background: "#fff",
                },
              }}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              style={styles.input}
              secureTextEntry={!showPassword}
              disabled={loading}
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
              outlineColor="#e0e0e0"
              activeOutlineColor="#667eea"
              theme={{
                colors: {
                  background: "#fff",
                },
              }}
            />

            <Button
              mode="contained"
              onPress={handleLogin}
              style={styles.button}
              loading={loading}
              disabled={loading}
              buttonColor="#667eea"
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              {loading ? "Memproses..." : "Masuk"}
            </Button>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              onPress={goToRegister}
              disabled={loading}
              style={styles.registerContainer}
            >
              <Text style={styles.registerText}>
                Belum punya akun?{" "}
                <Text style={styles.registerLink}>Daftar sekarang</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Snackbar
          visible={snackbar.visible}
          onDismiss={hideSnackbar}
          duration={3000}
          style={[
            styles.snackbar,
            snackbar.type === "success"
              ? styles.snackbarSuccess
              : styles.snackbarError,
          ]}
          action={{
            label: "Tutup",
            onPress: hideSnackbar,
            textColor: "#fff",
          }}
        >
          <View style={styles.snackbarContent}>
            <MaterialCommunityIcons
              name={
                snackbar.type === "success" ? "check-circle" : "alert-circle"
              }
              size={20}
              color="#fff"
              style={styles.snackbarIcon}
            />
            <Text style={styles.snackbarText}>{snackbar.message}</Text>
          </View>
        </Snackbar>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
  },
  formContainer: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 40,
  },
  form: {
    paddingHorizontal: 24,
  },
  input: {
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  button: {
    marginTop: 8,
    borderRadius: 12,
    elevation: 2,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#e0e0e0",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#999",
    fontSize: 14,
  },
  registerContainer: {
    alignItems: "center",
    paddingVertical: 12,
  },
  registerText: {
    fontSize: 15,
    color: "#666",
  },
  registerLink: {
    color: "#667eea",
    fontWeight: "600",
  },
  snackbar: {
    marginBottom: 20,
    borderRadius: 12,
  },
  snackbarSuccess: {
    backgroundColor: "#4caf50",
  },
  snackbarError: {
    backgroundColor: "#f44336",
  },
  snackbarContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  snackbarIcon: {
    marginRight: 8,
  },
  snackbarText: {
    color: "#fff",
    fontSize: 15,
    flex: 1,
  },
});
