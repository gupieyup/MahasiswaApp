// src/components/MahasiswaModal.js
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  Button,
  Modal,
  Portal,
  Text,
  TextInput,
  Title,
} from "react-native-paper";

const MahasiswaModal = ({ visible, onDismiss, onSave, mahasiswa }) => {
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (mahasiswa) {
      // Edit mode - populate fields
      setNama(mahasiswa.nama || "");
      setNim(mahasiswa.nim || "");
      setJurusan(mahasiswa.jurusan || "");
    } else {
      // Add mode - clear fields
      setNama("");
      setNim("");
      setJurusan("");
    }
    setErrors({});
  }, [mahasiswa, visible]);

  const validate = () => {
    const newErrors = {};

    if (!nama.trim()) {
      newErrors.nama = "Nama harus diisi";
    }

    if (!nim.trim()) {
      newErrors.nim = "NIM harus diisi";
    } else if (!/^\d+$/.test(nim.trim())) {
      newErrors.nim = "NIM harus berupa angka";
    }

    if (!jurusan.trim()) {
      newErrors.jurusan = "Jurusan harus diisi";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave({
        nama: nama.trim(),
        nim: nim.trim(),
        jurusan: jurusan.trim(),
      });
    }
  };

  const handleCancel = () => {
    setNama("");
    setNim("");
    setJurusan("");
    setErrors({});
    onDismiss();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modalContainer}
      >
        <ScrollView>
          <Title style={styles.title}>
            {mahasiswa ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
          </Title>

          <TextInput
            label="Nama Lengkap"
            value={nama}
            onChangeText={setNama}
            mode="outlined"
            style={styles.input}
            error={!!errors.nama}
          />
          {errors.nama && <Text style={styles.errorText}>{errors.nama}</Text>}

          <TextInput
            label="NIM"
            value={nim}
            onChangeText={setNim}
            mode="outlined"
            style={styles.input}
            keyboardType="numeric"
            error={!!errors.nim}
          />
          {errors.nim && <Text style={styles.errorText}>{errors.nim}</Text>}

          <TextInput
            label="Jurusan"
            value={jurusan}
            onChangeText={setJurusan}
            mode="outlined"
            style={styles.input}
            error={!!errors.jurusan}
          />
          {errors.jurusan && (
            <Text style={styles.errorText}>{errors.jurusan}</Text>
          )}

          <View style={styles.buttonContainer}>
            <Button
              mode="outlined"
              onPress={handleCancel}
              style={[styles.button, styles.cancelButton]}
            >
              Batal
            </Button>
            <Button mode="contained" onPress={handleSave} style={styles.button}>
              Simpan
            </Button>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
    borderRadius: 8,
    maxHeight: "80%",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    marginBottom: 8,
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 12,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  cancelButton: {
    borderColor: "#666",
  },
});

export default MahasiswaModal;
