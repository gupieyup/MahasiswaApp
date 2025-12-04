// app/(tabs)/index.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Animated,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Dialog,
  FAB,
  Paragraph,
  Portal,
  Snackbar,
  Text,
  Title,
} from "react-native-paper";
import MahasiswaModal from "../../src/components/MahasiswaModal";
import authService from "../../src/services/authService";
import mahasiswaService from "../../src/services/mahasiswaService";

export default function HomeScreen() {
  const router = useRouter();
  const [mahasiswaList, setMahasiswaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMahasiswa, setSelectedMahasiswa] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    nama: string;
  } | null>(null);
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "success" as "success" | "error" | "info",
  });

  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(50);

  useEffect(() => {
    loadUserData();
    setupRealtimeListener();
    animateIn();
  }, []);

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadUserData = async () => {
    try {
      const user = await authService.getCurrentUser();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
      showSnackbar("Gagal memuat data pengguna", "error");
    }
  };

  const setupRealtimeListener = () => {
    const unsubscribe = mahasiswaService.getMahasiswaRealtime((data: any) => {
      setMahasiswaList(data);
      setLoading(false);
      setRefreshing(false);
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  };

  const showSnackbar = (
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    setSnackbar({ visible: true, message, type });
  };

  const hideSnackbar = () => {
    setSnackbar({ ...snackbar, visible: false });
  };

  const onRefresh = () => {
    setRefreshing(true);
    showSnackbar("Memperbarui data...", "info");
  };

  const handleLogout = () => {
    setLogoutDialogVisible(true);
  };

  const confirmLogout = async () => {
    setLogoutDialogVisible(false);
    try {
      setCurrentUser(null);
      setMahasiswaList([]);
      setLoading(true);

      const result = await authService.logout();

      if (result.success) {
        showSnackbar("Berhasil keluar. Sampai jumpa! 👋", "success");
        setTimeout(() => {
          router.replace("/(auth)/login");
        }, 800);
      } else {
        setLoading(false);
        showSnackbar("Gagal keluar. Silakan coba lagi", "error");
      }
    } catch (error) {
      console.error("Logout error:", error);
      setLoading(false);
      showSnackbar("Terjadi kesalahan saat keluar", "error");
    }
  };

  const handleAdd = () => {
    setSelectedMahasiswa(null);
    setModalVisible(true);
  };

  const handleEdit = (mahasiswa: any) => {
    setSelectedMahasiswa(mahasiswa);
    setModalVisible(true);
  };

  const handleDelete = (id: string, nama: string) => {
    setItemToDelete({ id, nama });
    setDeleteDialogVisible(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    setDeleteDialogVisible(false);
    try {
      const result = await mahasiswaService.deleteMahasiswa(itemToDelete.id);
      if (result.success) {
        showSnackbar(
          `${itemToDelete.nama} berhasil dihapus dari daftar`,
          "success"
        );
      } else {
        showSnackbar(result.error || "Gagal menghapus data mahasiswa", "error");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showSnackbar("Terjadi kesalahan saat menghapus data", "error");
    }
    setItemToDelete(null);
  };

  const handleSave = async (data: any) => {
    try {
      let result;

      if (selectedMahasiswa) {
        result = await mahasiswaService.updateMahasiswa(
          selectedMahasiswa.id,
          data
        );
      } else {
        result = await mahasiswaService.addMahasiswa(data);
      }

      if (result.success) {
        setModalVisible(false);
        setSelectedMahasiswa(null);
        showSnackbar(
          selectedMahasiswa
            ? `Data ${data.nama} berhasil diperbarui 📝`
            : `${data.nama} berhasil ditambahkan ke daftar ✨`,
          "success"
        );
      } else {
        showSnackbar(result.error || "Terjadi kesalahan", "error");
      }
    } catch (error) {
      console.error("Save error:", error);
      showSnackbar("Terjadi kesalahan saat menyimpan data", "error");
    }
  };

  const handleModalDismiss = () => {
    setModalVisible(false);
    setSelectedMahasiswa(null);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Card style={styles.card}>
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardGradient}
      >
      </LinearGradient>

      <Card.Content style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <View style={styles.nameContainer}>
              <MaterialCommunityIcons
                name="account-circle"
                size={20}
                color="#667eea"
              />
              <Title style={styles.cardTitle}>{item.nama}</Title>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="card-account-details"
                size={16}
                color="#666"
              />
              <Paragraph style={styles.cardText}>NIM: {item.nim}</Paragraph>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="school" size={16} color="#666" />
              <Paragraph style={styles.cardText}>{item.jurusan}</Paragraph>
            </View>
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => handleEdit(item)}
            >
              <MaterialCommunityIcons name="pencil" size={18} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleDelete(item.id, item.nama)}
            >
              <MaterialCommunityIcons name="delete" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <MaterialCommunityIcons
          name="account-group-outline"
          size={80}
          color="#ccc"
        />
      </View>
      <Text style={styles.emptyTitle}>Belum Ada Data</Text>
      <Text style={styles.emptySubtitle}>
        Tambahkan mahasiswa pertama dengan menekan tombol + di bawah
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerGradient}
      >
        <Appbar.Header style={styles.appbar}>
          <Appbar.Content
            title="Data Mahasiswa"
            titleStyle={styles.appbarTitle}
          />
          <Appbar.Action
            icon="logout"
            onPress={handleLogout}
            color="#fff"
            style={styles.logoutButton}
          />
        </Appbar.Header>

        {currentUser && (
          <View style={styles.userInfo}>
            <View style={styles.userAvatarContainer}>
              <MaterialCommunityIcons
                name="account-circle"
                size={40}
                color="#fff"
              />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.welcomeText}>Selamat Datang,</Text>
              <Text style={styles.userEmail}>{currentUser.email}</Text>
            </View>
          </View>
        )}
      </LinearGradient>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons
            name="account-group"
            size={24}
            color="#667eea"
          />
          <Text style={styles.statNumber}>{mahasiswaList.length}</Text>
          <Text style={styles.statLabel}>Total Mahasiswa</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>Memuat data mahasiswa...</Text>
        </View>
      ) : mahasiswaList.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#667eea"]}
              tintColor="#667eea"
            />
          }
        >
          {renderEmptyState()}
        </ScrollView>
      ) : (
        <FlatList
          data={mahasiswaList}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#667eea"]}
              tintColor="#667eea"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={handleAdd}
        color="#fff"
        label={mahasiswaList.length === 0 ? "Tambah Mahasiswa" : undefined}
      />

      <MahasiswaModal
        visible={modalVisible}
        onDismiss={handleModalDismiss}
        onSave={handleSave}
        mahasiswa={selectedMahasiswa}
      />

      <Portal>
        <Dialog
          visible={logoutDialogVisible}
          onDismiss={() => setLogoutDialogVisible(false)}
        >
          <Dialog.Title>Konfirmasi Keluar</Dialog.Title>
          <Dialog.Content>
            <Paragraph>Apakah Anda yakin ingin keluar dari aplikasi?</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutDialogVisible(false)}>Batal</Button>
            <Button
              onPress={confirmLogout}
              textColor="#d32f2f"
              mode="contained"
              buttonColor="#ffebee"
            >
              Keluar
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={deleteDialogVisible}
          onDismiss={() => setDeleteDialogVisible(false)}
        >
          <Dialog.Title>Hapus Mahasiswa</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              Apakah Anda yakin ingin menghapus{" "}
              <Text style={{ fontWeight: "bold" }}>{itemToDelete?.nama}</Text>{" "}
              dari daftar?
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteDialogVisible(false)}>Batal</Button>
            <Button
              onPress={confirmDelete}
              textColor="#d32f2f"
              mode="contained"
              buttonColor="#ffebee"
            >
              Hapus
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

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
          label: "OK",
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  headerGradient: {
    paddingBottom: 20,
  },
  appbar: {
    backgroundColor: "transparent",
    elevation: 0,
  },
  appbarTitle: {
    color: "#fff",
    fontWeight: "bold",
  },
  logoutButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  userAvatarContainer: {
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
  },
  userEmail: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  statsContainer: {
    paddingHorizontal: 16,
    marginTop: -30,
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#667eea",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    overflow: "hidden",
  },
  cardGradient: {
    height: 8,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingLeft: 16,
  },
  cardNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  cardNumberText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#667eea",
  },
  cardContent: {
    paddingTop: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardInfo: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
    color: "#333",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  cardActions: {
    flexDirection: "column",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  editButton: {
    backgroundColor: "#667eea",
  },
  deleteButton: {
    backgroundColor: "#f44336",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: "#667eea",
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
