// app/(auth)/register.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Button, Snackbar, Text, TextInput } from "react-native-paper";
import authService from "../../src/services/authService";

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "error" as "error" | "success" | "info",
  });

  const shakeAnimation = new Animated.Value(0);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const showSnackbar = (
    message: string,
    type: "error" | "success" | "info" = "error"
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

  const getPasswordStrength = (pass: string) => {
    if (pass.length === 0) return { strength: 0, text: "", color: "#e0e0e0" };
    if (pass.length < 6)
      return { strength: 1, text: "Lemah", color: "#f44336" };
    if (pass.length < 8)
      return { strength: 2, text: "Sedang", color: "#ff9800" };
    if (pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass))
      return { strength: 3, text: "Kuat", color: "#4caf50" };
    return { strength: 2, text: "Sedang", color: "#ff9800" };
  };

  const passwordStrength = getPasswordStrength(password);

  const handleRegister = async () => {
    // Validation
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      showSnackbar("Mohon lengkapi semua field yang tersedia");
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

    if (password !== confirmPassword) {
      showSnackbar("Password dan konfirmasi password tidak cocok");
      shake();
      return;
    }

    setLoading(true);
    const result = await authService.register(email, password);

    if (result.success) {
      showSnackbar("Akun berhasil dibuat! Selamat bergabung 🎉", "success");
      setTimeout(() => {
        setLoading(false);
        router.replace("/(tabs)");
      }, 1500);
    } else {
      setLoading(false);
      const errorMessage =
        result.error === "Email already exists"
          ? "Email ini sudah terdaftar. Gunakan email lain"
          : result.error === "Network error"
          ? "Koneksi internet bermasalah. Coba lagi"
          : "Terjadi kesalahan. Silakan coba lagi";
      showSnackbar(errorMessage);
      shake();
    }
  };

  const goToLogin = () => {
    router.back();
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={goToLogin}
              disabled={loading}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={24}
                color="#fff"
              />
            </TouchableOpacity>

            <View style={styles.logoContainer}>
              <MaterialCommunityIcons
                name="account-plus"
                size={64}
                color="#fff"
              />
            </View>
            <Text style={styles.title}>Daftar Akun</Text>
            <Text style={styles.subtitle}>
              Bergabunglah bersama kami sekarang
            </Text>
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

              {password.length > 0 && (
                <View style={styles.passwordStrengthContainer}>
                  <View style={styles.strengthBar}>
                    <View
                      style={[
                        styles.strengthBarFill,
                        {
                          width: `${(passwordStrength.strength / 3) * 100}%`,
                          backgroundColor: passwordStrength.color,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.strengthText,
                      { color: passwordStrength.color },
                    ]}
                  >
                    {passwordStrength.text}
                  </Text>
                </View>
              )}

              <TextInput
                label="Konfirmasi Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showConfirmPassword}
                disabled={loading}
                left={<TextInput.Icon icon="lock-check-outline" />}
                right={
                  <TextInput.Icon
                    icon={showConfirmPassword ? "eye-off" : "eye"}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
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

              {confirmPassword.length > 0 && password !== confirmPassword && (
                <View style={styles.matchIndicator}>
                  <MaterialCommunityIcons
                    name="alert-circle"
                    size={16}
                    color="#f44336"
                  />
                  <Text style={styles.matchText}>Password tidak cocok</Text>
                </View>
              )}

              {confirmPassword.length > 0 && password === confirmPassword && (
                <View style={[styles.matchIndicator, styles.matchSuccess]}>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={16}
                    color="#4caf50"
                  />
                  <Text style={[styles.matchText, styles.matchTextSuccess]}>
                    Password cocok
                  </Text>
                </View>
              )}

              <View style={styles.infoBox}>
                <MaterialCommunityIcons
                  name="information"
                  size={20}
                  color="#667eea"
                />
                <Text style={styles.infoText}>
                  Password minimal 6 karakter. Gunakan kombinasi huruf besar,
                  angka untuk keamanan maksimal.
                </Text>
              </View>

              <Button
                mode="contained"
                onPress={handleRegister}
                style={styles.button}
                loading={loading}
                disabled={loading}
                buttonColor="#667eea"
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
              >
                {loading ? "Mendaftar..." : "Buat Akun"}
              </Button>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>atau</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                onPress={goToLogin}
                disabled={loading}
                style={styles.loginContainer}
              >
                <Text style={styles.loginText}>
                  Sudah punya akun?{" "}
                  <Text style={styles.loginLink}>Masuk sekarang</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>

        <Snackbar
          visible={snackbar.visible}
          onDismiss={hideSnackbar}
          duration={3000}
          style={[
            styles.snackbar,
            snackbar.type === "success"
              ? styles.snackbarSuccess
              : snackbar.type === "info"
              ? styles.snackbarInfo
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
                snackbar.type === "success"
                  ? "check-circle"
                  : snackbar.type === "info"
                  ? "information"
                  : "alert-circle"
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
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 30,
  },
  backButton: {
    position: "absolute",
    left: 20,
    top: 60,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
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
    paddingBottom: 20,
  },
  form: {
    paddingHorizontal: 24,
  },
  input: {
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  passwordStrengthContainer: {
    marginBottom: 16,
  },
  strengthBar: {
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 6,
  },
  strengthBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: "600",
  },
  matchIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    marginTop: -4,
  },
  matchSuccess: {
    opacity: 0.8,
  },
  matchText: {
    fontSize: 13,
    color: "#f44336",
    marginLeft: 6,
  },
  matchTextSuccess: {
    color: "#4caf50",
  },
  infoBox: {
    flexDirection: "row",
    backgroundColor: "#e8eaf6",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 13,
    color: "#5c6bc0",
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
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
  loginContainer: {
    alignItems: "center",
    paddingVertical: 12,
  },
  loginText: {
    fontSize: 15,
    color: "#666",
  },
  loginLink: {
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
  snackbarInfo: {
    backgroundColor: "#2196f3",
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
