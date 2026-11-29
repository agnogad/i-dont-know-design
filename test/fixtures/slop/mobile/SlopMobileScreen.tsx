import React from "react";
import { ScrollView, TextInput, Text } from "react-native";

export function SlopMobileScreen({ items }) {
  return (
    <ScrollView>
      <TextInput placeholder="Search" allowFontScaling={false} />
      {items.map((item) => (
        <Text key={item.id}>{item.name}</Text>
      ))}
    </ScrollView>
  );
}
