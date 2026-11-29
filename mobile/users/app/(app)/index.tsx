import { useClerk, useUser } from "@clerk/expo";
import { Pressable, Text, View } from "react-native";

// TODO(ui): home screen design pending.
export default function HomeScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <View className="flex-1 items-center justify-center gap-4 p-4">
      <Text>Haema</Text>
      <Text>{user?.primaryEmailAddress?.emailAddress}</Text>
      <Pressable onPress={() => void signOut()} className="border px-4 py-2">
        <Text>Sign out</Text>
      </Pressable>
    </View>
  );
}
