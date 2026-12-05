import React, { useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Before from "./Before";
import After from "./After";
import { initialAddress } from "./address";

function Editor({ edition }) {
  const [address, setAddress] = useState(initialAddress);
  const [saved, setSaved] = useState(false);
  const Form = edition === "After" ? After : Before;
  if (!saved) return <Form address={address} onSave={value => { setAddress(value); setSaved(true); }} />;
  return (
    <ScrollView contentContainerStyle={styles.receipt}>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.heading}>Address saved</Text>
      <Text style={styles.address}>{address.street}{"\n"}{address.city}{"\n"}{address.postal}</Text>
      <Pressable accessibilityRole="button" style={styles.edit} onPress={() => setSaved(false)}>
        <Text style={styles.editText}>Edit address</Text>
      </Pressable>
    </ScrollView>
  );
}

export default function App() {
  const [edition, setEdition] = useState("After");
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.switcher}>
          {["Before", "After"].map(name => (
            <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: name === edition }}
              style={[styles.option, edition === name && styles.current]} onPress={() => setEdition(name)}>
              <Text style={styles.optionText}>{name}</Text>
            </Pressable>
          ))}
        </View>
        <Editor key={edition} edition={edition} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f6f7f1" },
  switcher: { flexDirection: "row", paddingHorizontal: 20, borderBottomWidth: 1, borderColor: "#c7cfc5" },
  option: { minHeight: 48, justifyContent: "center", paddingHorizontal: 16, borderBottomWidth: 3, borderColor: "transparent" },
  current: { borderColor: "#215642" },
  optionText: { color: "#274638", fontSize: 16, fontWeight: "600" },
  receipt: { padding: 24, gap: 20, alignSelf: "center", width: "100%", maxWidth: 550 },
  heading: { fontSize: 30, fontWeight: "700", color: "#18372f" },
  address: { color: "#273e32", fontSize: 20 },
  edit: { alignSelf: "flex-start", minHeight: 48, justifyContent: "center" },
  editText: { color: "#20583e", textDecorationLine: "underline", fontSize: 18 }
});
