// src/utils/debugUtils.js
import AsyncStorage from "@react-native-async-storage/async-storage";

export const debugUtils = {
  // Clear all AsyncStorage data
  clearAllStorage: async () => {
    try {
      await AsyncStorage.clear();
      console.log("All AsyncStorage cleared");
      return true;
    } catch (error) {
      console.error("Error clearing storage:", error);
      return false;
    }
  },

  // Get all keys in AsyncStorage
  getAllKeys: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      console.log("All AsyncStorage keys:", keys);
      return keys;
    } catch (error) {
      console.error("Error getting keys:", error);
      return [];
    }
  },

  // Get all data in AsyncStorage
  getAllData: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const data = await AsyncStorage.multiGet(keys);
      console.log("All AsyncStorage data:", data);
      return data;
    } catch (error) {
      console.error("Error getting data:", error);
      return [];
    }
  },
};

export default debugUtils;
