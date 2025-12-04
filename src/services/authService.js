// src/services/authService.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../config/firebase";
import storageService from "./storageService";

export const authService = {
  // Register new user
  register: async (email, password) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // Save user data to AsyncStorage
      const userData = {
        uid: user.uid,
        email: user.email,
      };
      await storageService.saveUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      console.error("Registration error:", error);
      // Return error code instead of error message untuk handling yang lebih baik
      return { success: false, error: error.code || error.message };
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // Save user data to AsyncStorage
      const userData = {
        uid: user.uid,
        email: user.email,
      };
      await storageService.saveUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      console.error("Login error:", error);
      // Return error code instead of error message untuk handling yang lebih baik
      return { success: false, error: error.code || error.message };
    }
  },

  // Logout user
  logout: async () => {
    try {
      console.log("Logging out user...");

      // Sign out from Firebase
      await signOut(auth);
      console.log("Firebase signout successful");

      // Remove user data from AsyncStorage
      await storageService.removeUser();
      console.log("User data removed from storage");

      // Verify it's actually removed
      const checkUser = await storageService.getUser();
      console.log("User after logout:", checkUser);

      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      return { success: false, error: error.code || error.message };
    }
  },

  // Get current user from storage
  getCurrentUser: async () => {
    return await storageService.getUser();
  },

  // Check if user is logged in
  isLoggedIn: async () => {
    return await storageService.isLoggedIn();
  },
};

export default authService;
