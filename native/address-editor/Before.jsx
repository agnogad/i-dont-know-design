import React, { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { fields, validate } from "./address";

export default function Before({ address, onSave }) {
  const [draft, setDraft] = useState(address);
  const [message, setMessage] = useState("");
  function submit() {
    const { values, errors } = validate(draft);
    if (Object.keys(errors).length) setMessage("Complete all fields.");
    else onSave(values);
  }
  return (
    <View style={{ padding: 16, gap: 10 }}>
      <Text allowFontScaling={false} style={{ fontSize: 16 }}>Edit address</Text>
      {fields.map(({ key, label }) => (
        <TextInput key={key} placeholder={label} value={draft[key]}
          accessibilityLabel={label}
          onChangeText={value => setDraft({ ...draft, [key]: value })}
          style={{ backgroundColor: "white", borderWidth: 1, borderColor: "#999", padding: 5 }} />
      ))}
      {message ? <Text>{message}</Text> : null}
      <Button title="Save" onPress={submit} />
    </View>
  );
}
