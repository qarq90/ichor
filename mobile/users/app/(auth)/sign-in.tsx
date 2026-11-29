import { useState } from "react";
import { Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { useSignIn } from "@clerk/expo";
import { FormField } from "@/components/form-field";
import { FormButton } from "@/components/form-button";
import { firstGlobalError } from "@/lib/clerk-errors";

// TODO(ui): screen layout pending.
export default function SignInScreen() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const busy = fetchStatus === "fetching";

  // New device (client trust) or email 2FA: Clerk wants an emailed code before issuing a session.
  const needsCode = signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor";
  const formError = firstGlobalError(errors);

  const finish = async () => {
    await signIn.finalize({ navigate: () => router.replace("/") });
  };

  const onSubmitPassword = async () => {
    const { error } = await signIn.password({ identifier: email.trim(), password });
    if (error) return;

    if (signIn.status === "complete") {
      await finish();
    } else if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      await signIn.mfa.sendEmailCode();
    }
  };

  const onSubmitCode = async () => {
    const { error } = await signIn.mfa.verifyEmailCode({ code: code.trim() });
    if (!error && signIn.status === "complete") await finish();
  };

  return (
    <View className="flex-1 justify-center gap-4 p-4">
      <Text>Sign in</Text>

      {needsCode ? (
        <>
          <Text>We sent a code to {email}.</Text>
          <FormField
            label="Verification code"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            error={errors.fields.code?.message}
          />
          <FormButton title="Verify" onPress={() => void onSubmitCode()} disabled={busy || !code} />
          <FormButton title="Use a different account" onPress={() => void signIn.reset()} disabled={busy} />
        </>
      ) : (
        <>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            error={errors.fields.identifier?.message}
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
            error={errors.fields.password?.message}
          />
          <FormButton
            title="Sign in"
            onPress={() => void onSubmitPassword()}
            disabled={busy || !email || !password}
          />
        </>
      )}

      {formError ? <Text className="text-red-600">{formError}</Text> : null}

      <Link href="/sign-up">
        <Text>No account yet? Sign up</Text>
      </Link>
    </View>
  );
}
