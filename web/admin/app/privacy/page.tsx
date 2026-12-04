import type { Metadata } from "next";
import Link from "next/link";
import { DocPage, type DocSection } from "@/components/doc-page/doc-page";

export const metadata: Metadata = {
    title: "Privacy policy",
    description: "What data Haema collects, why, and how it is protected.",
};

const OVERVIEW = "Overview";
const COLLECT = "What we collect";
const USE = "How we use it";
const SHARING = "Who sees it";
const PROTECTION = "Keeping it safe";
const RIGHTS = "Your rights";

const sections: DocSection[] = [
    {
        id: "summary",
        group: OVERVIEW,
        title: "The short version",
        content: (
            <ul>
                <li>We collect only what we need to connect donors, patients and blood banks.</li>
                <li>We never sell your data or use your health information for advertising.</li>
                <li>Documents you upload are encrypted before they are stored.</li>
                <li>
                    Other users never see your phone number or exact location. Requesters see a
                    donor&apos;s first name and approximate distance only.
                </li>
                <li>You can see, correct, download or delete your data.</li>
            </ul>
        ),
    },
    {
        id: "who-we-are",
        group: OVERVIEW,
        title: "Who we are",
        content: (
            <p>
                Haema is a blood management service that connects donors, people who need blood,
                blood banks and doctors. In this policy, &quot;we&quot; and &quot;us&quot; mean
                Haema. We decide how your personal data is used, and we are responsible for
                protecting it. This policy is written with India&apos;s Digital Personal Data
                Protection Act, 2023 in mind.
            </p>
        ),
    },
    {
        id: "what-we-collect",
        group: COLLECT,
        title: "Information we collect",
        content: (
            <>
                <h4>Details you give us</h4>
                <ul>
                    <li>
                        <strong>Account:</strong> your name, email address and phone number.
                    </li>
                    <li>
                        <strong>Donor profile:</strong> blood group, date of birth, gender, weight,
                        city and your last donation date.
                    </li>
                    <li>
                        <strong>Requests:</strong> the patient&apos;s name and age, blood group,
                        component and units needed, the hospital, and the requisition slip you
                        upload.
                    </li>
                    <li>
                        <strong>Eligibility answers:</strong> your answers to pre-donation
                        questions.
                    </li>
                    <li>
                        <strong>Appointments:</strong> the reason for your visit and any reports
                        you share with a doctor.
                    </li>
                    <li>
                        <strong>Rare Blood Network:</strong> the lab report that confirms your
                        blood type.
                    </li>
                </ul>
                <h4>Details created as you use Haema</h4>
                <ul>
                    <li>bookings, donations, vitals and units recorded by blood banks;</li>
                    <li>notes and prescriptions added by doctors;</li>
                    <li>notifications, HemoQuest progress and squad membership;</li>
                    <li>basic technical data, such as device type and error logs.</li>
                </ul>
                <h4>Location</h4>
                <p>
                    Only if you allow it, we use your device&apos;s location to sort blood banks,
                    camps and requests by distance.
                </p>
            </>
        ),
    },
    {
        id: "health-data",
        group: COLLECT,
        title: "Health information",
        content: (
            <>
                <p>
                    Blood group, donation history, vitals, eligibility answers and medical
                    documents are health information. We treat them with extra care:
                </p>
                <ul>
                    <li>we use them only to provide the service you asked for;</li>
                    <li>we never sell them, or use them for advertising or profiling;</li>
                    <li>only people whose role needs them can see them.</li>
                </ul>
            </>
        ),
    },
    {
        id: "documents",
        group: COLLECT,
        title: "Documents you upload",
        content: (
            <>
                <p>
                    Requisition slips, lab reports and medical reports are encrypted on our
                    server before they are stored, using AES-256 encryption. The stored files
                    don&apos;t contain your name or the file name.
                </p>
                <p>
                    You can open your own documents. Blood bank staff can open the documents
                    linked to a request or verification they handle, and doctors can open
                    reports you share with them. Every document is opened through Haema; there
                    are no public download links.
                </p>
            </>
        ),
    },
    {
        id: "location",
        group: COLLECT,
        title: "Location",
        content: (
            <p>
                Your location is used to sort results by distance and to find requests near
                you. We don&apos;t keep a history of where you have been. You can turn location
                off in your device settings at any time; Haema will then use the city in your
                profile.
            </p>
        ),
    },
    {
        id: "cookies",
        group: COLLECT,
        title: "Cookies",
        content: (
            <p>
                We use only the cookies needed to keep you signed in and to remember settings
                such as your theme. We don&apos;t use advertising or cross-site tracking
                cookies.
            </p>
        ),
    },
    {
        id: "how-we-use-it",
        group: USE,
        title: "Why we use it",
        content: (
            <ul>
                <li>to match requests with compatible donors and nearby blood banks;</li>
                <li>to let blood bank staff verify requests, manage stock and record donations;</li>
                <li>to work out your eligibility and remind you when you can donate again;</li>
                <li>to run bookings, appointments, Drop Trace and HemoQuest;</li>
                <li>to send you alerts and updates you have asked for;</li>
                <li>to keep Haema secure, prevent misuse and fix problems;</li>
                <li>
                    to understand how the service is used, using combined data that doesn&apos;t
                    identify you.
                </li>
            </ul>
        ),
    },
    {
        id: "consent",
        group: USE,
        title: "Your consent",
        content: (
            <>
                <p>
                    We ask for your consent when you sign up, and again before we use sensitive
                    data for something new, such as joining the Rare Blood Network or sharing
                    your history with a doctor.
                </p>
                <p>
                    You can withdraw consent at any time in{" "}
                    <Link href="/settings">Settings</Link>. Some features stop working without
                    it. For example, we can&apos;t alert you to requests without your blood group.
                </p>
            </>
        ),
    },
    {
        id: "notifications",
        group: USE,
        title: "Notifications",
        content: (
            <p>
                We send alerts for compatible requests, bookings, appointments and updates to
                your own requests. You can choose which ones you get in{" "}
                <Link href="/settings">Settings</Link>. If you are in the Rare Blood Network,
                urgent alerts for your blood type may still reach you while it is active.
            </p>
        ),
    },
    {
        id: "who-sees-what",
        group: SHARING,
        title: "Who can see your details",
        content: (
            <>
                <h4>Other donors and requesters</h4>
                <p>
                    When you offer to donate, the requester sees only your first name and your
                    approximate distance. Your phone number and exact location are never shown to
                    other users. Contact details are shared only after blood bank staff confirm
                    the match.
                </p>
                <h4>Blood bank staff</h4>
                <p>
                    Staff see the details they need to verify requests, check you in, record
                    donations and manage stock at their blood bank.
                </p>
                <h4>Doctors</h4>
                <p>
                    A doctor sees your appointment details and anything you choose to share.
                    They see your wider donation history only if you give consent.
                </p>
                <h4>Leaderboards and squads</h4>
                <p>
                    HemoQuest shows your display name and rank. You can hide yourself from public
                    leaderboards in Settings.
                </p>
            </>
        ),
    },
    {
        id: "sharing",
        group: SHARING,
        title: "Sharing with others",
        content: (
            <>
                <p>
                    We share data only with the blood banks and doctors involved in your request,
                    donation or appointment, and with service providers that run parts of Haema
                    for us:
                </p>
                <ul>
                    <li>hosting and database services;</li>
                    <li>sign-in and account security;</li>
                    <li>encrypted file storage;</li>
                    <li>maps and push notifications.</li>
                </ul>
                <p>
                    These providers may use the data only to provide their service to us. We may
                    also share data if the law requires it, or to protect someone&apos;s life or
                    safety. We don&apos;t sell personal data.
                </p>
            </>
        ),
    },
    {
        id: "security",
        group: PROTECTION,
        title: "How we protect it",
        content: (
            <ul>
                <li>All data is sent over encrypted connections.</li>
                <li>Uploaded documents are encrypted at rest.</li>
                <li>Staff access is limited to what their role needs.</li>
                <li>Admin actions, such as approving requests or issuing units, are logged.</li>
                <li>Sensitive actions are rate-limited to slow down misuse.</li>
            </ul>
        ),
    },
    {
        id: "retention",
        group: PROTECTION,
        title: "How long we keep it",
        content: (
            <>
                <p>
                    We keep your data while your account is open. When you delete your account,
                    we delete or anonymise your personal data, except where we must keep it.
                </p>
                <p>
                    Donation records may be kept for longer where blood bank regulations require
                    it, because they help trace the safety of blood units. Uploaded documents are
                    deleted when they are no longer needed for the request or verification they
                    belong to.
                </p>
            </>
        ),
    },
    {
        id: "your-rights",
        group: RIGHTS,
        title: "Your choices and rights",
        content: (
            <>
                <p>You can:</p>
                <ul>
                    <li>see and correct your details in your <Link href="/profile">profile</Link>;</li>
                    <li>mark yourself as unavailable to donate;</li>
                    <li>choose which notifications you get;</li>
                    <li>pause or leave the Rare Blood Network;</li>
                    <li>ask for a summary or copy of your data;</li>
                    <li>withdraw consent, or delete your account;</li>
                    <li>name someone to act for you if you are unable to.</li>
                </ul>
                <p>We aim to respond to requests within 30 days.</p>
            </>
        ),
    },
    {
        id: "children",
        group: RIGHTS,
        title: "Children",
        content: (
            <p>
                Haema accounts are for people aged 18 and over. A parent or guardian can raise a
                request for a patient under 18; we use the child&apos;s details only for that
                request.
            </p>
        ),
    },
    {
        id: "changes",
        group: RIGHTS,
        title: "Changes to this policy",
        content: (
            <p>
                If we change how we use your data, we&apos;ll update this page and its date,
                and tell you in the app. If a change needs your consent, we&apos;ll ask before
                it applies to you.
            </p>
        ),
    },
    {
        id: "contact",
        group: RIGHTS,
        title: "Questions and complaints",
        content: (
            <p>
                Questions about your data, or want to make a request or complaint?{" "}
                <Link href="/contact">Get in touch</Link>. If you are not satisfied with our
                answer, you can complain to the Data Protection Board of India.
            </p>
        ),
    },
];

export default function PrivacyPage() {
    return (
        <DocPage
            title="Privacy policy"
            updated="4 December 2026"
            intro={
                <p>
                    Haema handles health information, so we collect only what we need to connect
                    donors, patients and blood banks, and we protect it carefully. This policy
                    explains what we collect, why, who can see it, and the choices you have.
                </p>
            }
            sections={sections}
        />
    );
}
