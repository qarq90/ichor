"use client";

import { MeGate } from "@/components/me-gate";
import { ProfileForm } from "@/components/profile-form";

export function OnboardingContent() {
  return (
    <MeGate>
      {(me) => (
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-xl font-semibold">{me.profile ? "Edit your donor profile" : "Set up your donor profile"}</h1>
            <p className="text-sm">We use this to match you with compatible requests near you.</p>
          </div>
          <ProfileForm profile={me.profile} />
        </div>
      )}
    </MeGate>
  );
}
