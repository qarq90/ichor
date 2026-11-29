import { useState } from "react";
import { Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { useSignUp } from "@clerk/expo";
import { FormField } from "@/components/form-field";
import { FormButton } from "@/components/form-button";
import { firstGlobalError } from "@/lib/clerk-errors";

// TODO(ui): screen layout pending.
export default function SignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const busy = fetchStatus === "fetching";

  const needsCode =
    signUp.status === "missing_requirements" && signUp.unverifiedFields.includes("email_address");
  const formError = firstGlobalError(errors);

  const finish = async () => {
    // TODO: route to onboarding (blood group, DOB, etc.) once that screen exists.
    await signUp.finalize({ navigate: () => router.replace("/") });
  };

  const onSubmitDetails = async () => {
    const { error } = await signUp.password({ emailAddress: email.trim(), password });
    if (error) return;

    if (signUp.status === "complete") {
      await finish();
    } else if (signUp.unverifiedFields.includes("email_address")) {
      await signUp.verifications.sendEmailCode();
    }
  };

  const onSubmitCode = async () => {
    const { error } = await signUp.verifications.verifyEmailCode({ code: code.trim() });
    if (!error && signUp.status === "complete") await finish();
  };

  return (
    <View className="flex-1 justify-center gap-4 p-4">
      <Text>Create account</Text>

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
          <FormButton title="Verify email" onPress={() => void onSubmitCode()} disabled={busy || !code} />
          <FormButton
            title="Resend code"
            onPress={() => void signUp.verifications.sendEmailCode()}
            disabled={busy}
          />
        </>
      ) : (
        <>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            error={errors.fields.emailAddress?.message}
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            error={errors.fields.password?.message}
          />
          <FormButton
            title="Sign up"
            onPress={() => void onSubmitDetails()}
            disabled={busy || !email || !password}
          />
        </>
      )}

      {formError ? <Text className="text-red-600">{formError}</Text> : null}

      <Link href="/sign-in">
        <Text>Already have an account? Sign in</Text>
      </Link>
    </View>
  );
}
