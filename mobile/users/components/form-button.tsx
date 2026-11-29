import { Pressable, Text } from "react-native";

type FormButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

// TODO(ui): unstyled placeholder button.
export function FormButton({ title, onPress, disabled }: FormButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`w-full items-center border px-4 py-3 ${disabled ? "opacity-50" : ""}`}
    >
      <Text>{title}</Text>
    </Pressable>
  );
}
