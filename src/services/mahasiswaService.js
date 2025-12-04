// src/services/mahasiswaService.js
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";

const COLLECTION_NAME = "mahasiswa";

export const mahasiswaService = {
  // Add new mahasiswa
  addMahasiswa: async (data) => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        nama: data.nama,
        nim: data.nim,
        jurusan: data.jurusan,
        createdAt: new Date().toISOString(),
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error("Error adding mahasiswa:", error);
      return { success: false, error: error.message };
    }
  },

  // Update mahasiswa
  updateMahasiswa: async (id, data) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        nama: data.nama,
        nim: data.nim,
        jurusan: data.jurusan,
        updatedAt: new Date().toISOString(),
      });
      return { success: true };
    } catch (error) {
      console.error("Error updating mahasiswa:", error);
      return { success: false, error: error.message };
    }
  },

  // Delete mahasiswa
  deleteMahasiswa: async (id) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
      return { success: true };
    } catch (error) {
      console.error("Error deleting mahasiswa:", error);
      return { success: false, error: error.message };
    }
  },

  // Get mahasiswa with realtime listener
  getMahasiswaRealtime: (callback) => {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const mahasiswaList = [];
          querySnapshot.forEach((doc) => {
            mahasiswaList.push({
              id: doc.id,
              ...doc.data(),
            });
          });
          callback(mahasiswaList);
        },
        (error) => {
          console.error("Error getting mahasiswa realtime:", error);
          callback([]);
        }
      );

      return unsubscribe;
    } catch (error) {
      console.error("Error setting up realtime listener:", error);
      return null;
    }
  },
};

export default mahasiswaService;
