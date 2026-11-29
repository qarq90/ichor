import { Text, TextInput, View, type TextInputProps } from "react-native";

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
};

// TODO(ui): unstyled placeholder input; replace with design-system field.
export function FormField({ label, error, ...inputProps }: FormFieldProps) {
  return (
    <View className="w-full gap-1">
      <Text>{label}</Text>
      <TextInput className="border px-3 py-2" autoCapitalize="none" {...inputProps} />
      {error ? <Text className="text-red-600">{error}</Text> : null}
    </View>
  );
}
