import { Platform } from "react-native";

export const fields = [
  { key: "street", label: "Street address", autoComplete: "street-address" },
  { key: "city", label: "Town or city", autoComplete: Platform.select({ android: "postal-address-locality", web: "address-level2" }) },
  { key: "postal", label: "Postal code", autoComplete: "postal-code" }
];

export function initialAddress() {
  return { street: "14 Railway Terrace", city: "York", postal: "YO24 1AB" };
}

export function validate(draft) {
  const values = {};
  const errors = {};
  for (const { key, label } of fields) {
    values[key] = draft[key].trim();
    if (!values[key]) errors[key] = `Enter your ${label.toLowerCase()}.`;
  }
  return { values, errors };
}
