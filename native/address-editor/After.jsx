import React, { useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { fields, validate } from "./address";

export default function After({ address, onSave }) {
  const [draft, setDraft] = useState(address);
  const [errors, setErrors] = useState({});
  const [focused, setFocused] = useState(null);
  const inputs = useRef({});

  function submit() {
    const { values, errors: nextErrors } = validate(draft);
    setErrors(nextErrors);
    const first = fields.find(field => nextErrors[field.key]);
    if (first) inputs.current[first.key]?.focus();
    else {
      Keyboard.dismiss();
      onSave(values);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <Text accessibilityRole="header" style={styles.title}>Delivery address</Text>
        <Text style={styles.intro}>Where should we send your parcel?</Text>
        {/* idnd-ignore unvirtualized-list -- This form always has exactly three address fields. */}
        {fields.map(({ key, label, autoComplete }, i) => (
          <View key={key} style={styles.field}>
            <Text style={styles.label} onPress={() => inputs.current[key]?.focus()}>{label}</Text>
            <TextInput
              ref={input => { inputs.current[key] = input; }}
              accessibilityLabel={label}
              accessibilityHint={errors[key]}
              autoComplete={autoComplete}
              textContentType={Platform.OS === "ios" && key === "city" ? "addressCity" : undefined}
              autoCapitalize={key === "postal" ? "characters" : "words"}
              style={[styles.input, focused === key && styles.focused, errors[key] && styles.invalid]}
              value={draft[key]}
              onChangeText={value => {
                setDraft(previous => ({ ...previous, [key]: value }));
                if (errors[key] && value.trim()) setErrors(previous => ({ ...previous, [key]: undefined }));
              }}
              onFocus={() => setFocused(key)} onBlur={() => setFocused(null)}
              returnKeyType={i === fields.length - 1 ? "done" : "next"}
              submitBehavior="submit"
              onSubmitEditing={() => {
                const next = fields[i + 1];
                if (next) inputs.current[next.key]?.focus();
                else submit();
              }}
            />
            {errors[key] ? <Text accessibilityRole="alert" style={styles.error}>{errors[key]}</Text> : null}
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={submit}
          style={({ pressed }) => [styles.save, pressed && { opacity: 0.86 }]}>
          <Text style={styles.saveText}>Save address</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  form: { paddingHorizontal: 24, paddingVertical: 32, width: "100%", maxWidth: 550, alignSelf: "center" },
  title: { fontSize: 34, fontWeight: "700", color: "#18372f", letterSpacing: -1 },
  intro: { fontSize: 16, color: "#465950", marginTop: 8, marginBottom: 30 },
  field: { marginBottom: 20, gap: 7 },
  label: { fontSize: 16, fontWeight: "600", color: "#20372f" },
  input: { minHeight: 52, paddingHorizontal: 14, paddingVertical: 11, fontSize: 18, color: "#192e26",
    borderRadius: 8, borderWidth: 2, borderColor: "#8a988d", backgroundColor: "#fff" },
  focused: { borderColor: "#21634d" },
  invalid: { borderColor: "#962e21" },
  error: { color: "#952817", fontSize: 15 },
  save: { minHeight: 52, padding: 14, backgroundColor: "#215642", borderRadius: 8, alignItems: "center" },
  saveText: { fontSize: 17, fontWeight: "700", color: "#fff" }
});
