// src/services/storageService.js
import AsyncStorage from "@react-native-async-storage/async-storage";

export const storageService = {
  // Save user data
  saveUser: async (userData) => {
    try {
      await AsyncStorage.setItem("user", JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error("Error saving user:", error);
      return false;
    }
  },

  // Get user data
  getUser: async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  },

  // Remove user data (logout)
  removeUser: async () => {
    try {
      console.log("Removing user from AsyncStorage...");
      await AsyncStorage.removeItem("user");

      // Verify removal
      const check = await AsyncStorage.getItem("user");
      console.log("User data after removal:", check);

      return true;
    } catch (error) {
      console.error("Error removing user:", error);
      return false;
    }
  },

  // Check if user is logged in
  isLoggedIn: async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      const loggedIn = userData !== null;
      console.log("Login check:", {
        loggedIn,
        userData: userData ? "exists" : "null",
      });
      return loggedIn;
    } catch (error) {
      console.error("Error checking login status:", error);
      return false;
    }
  },
};

export default storageService;
