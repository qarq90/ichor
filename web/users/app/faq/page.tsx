import type { Metadata } from "next";
import Link from "next/link";
import { DocPage, type DocSection } from "@/components/doc-page/doc-page";

export const metadata: Metadata = {
    title: "FAQ",
    description:
        "Answers to common questions about donating blood and using Haema.",
};

const DONATING = "Donating blood";
const COMPATIBILITY = "Blood Groups";
const REQUESTS = "Blood requests";
const BANKS = "Blood banks & camps";
const APPOINTMENTS = "Doctor appointments";
const TRACE = "Drop Trace";
const ACCOUNT = "Account & privacy";
const FEATURES = "HemoQuest & Rare Bloods";

const sections: DocSection[] = [
    // Donating blood
    {
        id: "who-can-donate",
        group: DONATING,
        title: "Who can donate blood?",
        content: (
            <>
                <p>
                    Most healthy adults can. As a general guide, you should be:
                </p>
                <ul>
                    <li>aged 18 to 65;</li>
                    <li>at least 45 kg in weight;</li>
                    <li>
                        feeling well on the day, with no fever, cold or
                        infection;
                    </li>
                    <li>past the minimum gap since your last donation.</li>
                </ul>
                <p>
                    The blood bank checks your health before you donate. Try our{" "}
                    <Link href="/eligibility">quick eligibility check</Link>{" "}
                    first.
                </p>
            </>
        ),
    },
    {
        id: "how-often",
        group: DONATING,
        title: "How often can I donate?",
        content: (
            <p>
                You need to wait at least 90 days between whole-blood donations
                if you are male, and 120 days if you are female. Your body needs
                this time to rebuild its iron and red cells. Your{" "}
                <Link href="/dashboard">dashboard</Link> counts down to your
                next eligible date.
            </p>
        ),
    },
    {
        id: "deferral",
        group: DONATING,
        title: "Why might I be asked to wait?",
        content: (
            <>
                <p>
                    Some things mean you should wait before donating, to keep
                    you and the patient safe. Common reasons include:
                </p>
                <ul>
                    <li>a recent illness, infection or fever;</li>
                    <li>some medicines, such as antibiotics;</li>
                    <li>a recent tattoo, piercing or surgery;</li>
                    <li>low haemoglobin on the day;</li>
                    <li>pregnancy, or having recently given birth.</li>
                </ul>
                <p>
                    The blood bank tells you how long to wait. A deferral is not
                    a judgement; it&apos;s a safety step.
                </p>
            </>
        ),
    },
    {
        id: "how-long",
        group: DONATING,
        title: "How long does donating take?",
        content: (
            <p>
                The donation itself takes about 10 minutes. With registration, a
                short health check and a rest afterwards, plan for around 45
                minutes in total.
            </p>
        ),
    },
    {
        id: "how-much",
        group: DONATING,
        title: "How much blood is taken?",
        content: (
            <p>
                Usually 350 ml or 450 ml, depending on your weight. That&apos;s
                less than a tenth of the blood in an adult body, and your body
                replaces the fluid within a day or two.
            </p>
        ),
    },
    {
        id: "before-donating",
        group: DONATING,
        title: "How should I prepare?",
        content: (
            <ul>
                <li>
                    Eat a proper meal a few hours before, and drink plenty of
                    water.
                </li>
                <li>Get a good night&apos;s sleep.</li>
                <li>Avoid alcohol for 24 hours before donating.</li>
                <li>Bring a photo ID and your booking QR code.</li>
                <li>Wear a top with sleeves that roll up easily.</li>
            </ul>
        ),
    },
    {
        id: "after-donating",
        group: DONATING,
        title: "What should I do afterwards?",
        content: (
            <ul>
                <li>
                    Rest for 10–15 minutes and have the drink and snack
                    you&apos;re offered.
                </li>
                <li>Drink extra fluids for the rest of the day.</li>
                <li>
                    Avoid heavy exercise and lifting for the rest of the day.
                </li>
                <li>Keep the plaster on for a few hours.</li>
                <li>
                    If you feel faint, lie down with your feet raised and tell
                    someone.
                </li>
            </ul>
        ),
    },
    {
        id: "does-it-hurt",
        group: DONATING,
        title: "Does it hurt?",
        content: (
            <p>
                You&apos;ll feel a brief pinch when the needle goes in. Most
                people feel fine afterwards. A small bruise is normal and fades
                within a few days.
            </p>
        ),
    },
    {
        id: "where-blood-goes",
        group: DONATING,
        title: "What happens to my blood?",
        content: (
            <p>
                It is tested and usually separated into red cells, plasma and
                platelets, so one donation can help more than one patient. You
                can follow this with <Link href="/trace">Drop Trace</Link>.
            </p>
        ),
    },
    // Compatibility
    {
        id: "blood-groups",
        group: COMPATIBILITY,
        title: "What are the blood groups?",
        content: (
            <p>
                There are eight main groups: A+, A−, B+, B−, AB+, AB−, O+ and
                O−. The letters describe markers on your red cells, and the plus
                or minus is your Rh type.
            </p>
        ),
    },
    {
        id: "universal",
        group: COMPATIBILITY,
        title: "Who is the universal donor?",
        content: (
            <>
                <p>
                    For red cells, O− can be given to anyone, so it is called
                    the universal donor. AB+ can receive red cells from every
                    group, so it is the universal recipient.
                </p>
                <p>
                    Plasma works the other way round: AB plasma can be given to
                    any group. See the{" "}
                    <Link href="/compatibility">compatibility chart</Link>.
                </p>
            </>
        ),
    },
    {
        id: "dont-know-group",
        group: COMPATIBILITY,
        title: "I don't know my blood group.",
        content: (
            <p>
                Yes. You can add it later. Your blood group is tested whenever
                you donate, and the blood bank can update your record.
            </p>
        ),
    },
    // Requests
    {
        id: "raise-request",
        group: REQUESTS,
        title: "How do I request blood?",
        content: (
            <ol>
                <li>
                    Go to <Link href="/requests/new">New request</Link>.
                </li>
                <li>Enter the patient&apos;s details and the hospital.</li>
                <li>Choose the blood group, component and number of units.</li>
                <li>Choose how urgent it is.</li>
                <li>
                    Upload the requisition slip from the hospital, then review
                    and submit.
                </li>
            </ol>
        ),
    },
    {
        id: "urgency-levels",
        group: REQUESTS,
        title: "What do the urgency levels mean?",
        content: (
            <ul>
                <li>
                    <strong>Normal:</strong> needed for a planned procedure in
                    the coming days.
                </li>
                <li>
                    <strong>Urgent:</strong> needed within 24 hours.
                </li>
                <li>
                    <strong>Critical:</strong> a delay puts the patient&apos;s
                    life at risk.
                </li>
            </ul>
        ),
    },
    {
        id: "who-is-alerted",
        group: REQUESTS,
        title: "Who gets alerted about my request?",
        content: (
            <p>
                Donors in the same city whose blood group is compatible with the
                patient&apos;s, and the blood banks. Urgent and critical
                requests also send push notifications to donors&apos; phones.
            </p>
        ),
    },
    {
        id: "verification-time",
        group: REQUESTS,
        title: "How long does verification take?",
        content: (
            <p>
                Blood bank staff check requests as they come in, starting with
                the most urgent. You can follow each step on the request&apos;s
                page, and you&apos;ll be notified when its status changes.
            </p>
        ),
    },
    {
        id: "donor-details",
        group: REQUESTS,
        title: "Can I see who offered to donate?",
        content: (
            <p>
                You see each donor&apos;s first name and approximate distance.
                Contact details are shared only after blood bank staff confirm
                the match, to protect donors from unwanted calls.
            </p>
        ),
    },
    {
        id: "request-cost",
        group: REQUESTS,
        title: "Does it cost anything?",
        content: (
            <p>
                Using Haema is free, and Haema never charges for blood. The
                blood bank may charge its own processing fee for testing and
                preparing units.
            </p>
        ),
    },
    {
        id: "cancel-request",
        group: REQUESTS,
        title: "Can I cancel a request?",
        content: (
            <p>
                Yes, while it is pending or approved. Open the request from{" "}
                <Link href="/requests">Blood requests</Link> and cancel it, so
                donors and staff know it is no longer needed.
            </p>
        ),
    },
    // Blood banks, camps & bookings
    {
        id: "stock-accuracy",
        group: BANKS,
        title: "How up to date is blood bank stock?",
        content: (
            <p>
                Stock updates live as blood banks add, reserve, issue or discard
                units. Still, call the blood bank to confirm before you travel.
            </p>
        ),
    },
    {
        id: "camps",
        group: BANKS,
        title: "How do I book a slot at a camp?",
        content: (
            <p>
                Open <Link href="/camps">Camps</Link>, choose one near you, and
                pick a time slot. You can also book at a blood bank from{" "}
                <Link href="/donate/book">Book a slot</Link>.
            </p>
        ),
    },
    {
        id: "booking-qr",
        group: BANKS,
        title: "What is the QR code on my booking for?",
        content: (
            <p>
                Show it when you arrive. Staff scan it to check you in and
                record your donation against your account.
            </p>
        ),
    },
    {
        id: "reschedule",
        group: BANKS,
        title: "Can I reschedule or cancel a booking?",
        content: (
            <p>
                Yes. Open the booking from{" "}
                <Link href="/donate/bookings">My bookings</Link> and reschedule
                or cancel it. Please do this as early as you can, so someone
                else can take the slot.
            </p>
        ),
    },
    // Appointments
    {
        id: "book-doctor",
        group: APPOINTMENTS,
        title: "How do I book a doctor?",
        content: (
            <p>
                Find a doctor in <Link href="/doctors">Doctors</Link>, choose a
                date and time, add the reason for your visit and any reports,
                then confirm.
            </p>
        ),
    },
    {
        id: "video-call",
        group: APPOINTMENTS,
        title: "How do video appointments work?",
        content: (
            <p>
                At the appointment time, open it from{" "}
                <Link href="/appointments">Appointments</Link> and join the
                call. Use a quiet place with a stable connection.
            </p>
        ),
    },
    {
        id: "prescriptions",
        group: APPOINTMENTS,
        title: "Where do I find notes and prescriptions?",
        content: (
            <p>
                After the appointment, the doctor&apos;s notes and any
                prescription appear on the appointment&apos;s page.
            </p>
        ),
    },
    // Drop Trace
    {
        id: "what-is-drop-trace",
        group: TRACE,
        title: "What is Drop Trace?",
        content: (
            <p>
                Drop Trace shows the journey of each unit you donated: tested,
                separated into components, stored and issued to a hospital.
            </p>
        ),
    },
    {
        id: "who-received",
        group: TRACE,
        title: "Can I see who received my blood?",
        content: (
            <p>
                No. To protect patients&apos; privacy, Drop Trace never shows
                who received a unit. Recipients can send an anonymous thank-you
                note, which staff check first.
            </p>
        ),
    },
    // Account & privacy
    {
        id: "data-safety",
        group: ACCOUNT,
        title: "Is my health data safe?",
        content: (
            <p>
                Yes. Documents are encrypted before they are stored, only people
                whose role needs your data can see it, and your phone number and
                exact location are never shown to other users. Read our{" "}
                <Link href="/privacy">privacy policy</Link> for details.
            </p>
        ),
    },
    {
        id: "not-available",
        group: ACCOUNT,
        title: "Can I stop getting donation requests?",
        content: (
            <p>
                Yes. Turn off donor availability in{" "}
                <Link href="/settings">Settings</Link>. You&apos;ll stop getting
                request alerts until you turn it back on. You can also choose
                which notifications you get.
            </p>
        ),
    },
    {
        id: "change-details",
        group: ACCOUNT,
        title: "How do I change my details?",
        content: (
            <p>
                Update your name, contact details and donor information in your{" "}
                <Link href="/profile">profile</Link>.
            </p>
        ),
    },
    {
        id: "delete-account",
        group: ACCOUNT,
        title: "How do I delete my account?",
        content: (
            <p>
                Go to <Link href="/settings">Settings</Link> and choose to
                delete your account. Some donation records may be kept where
                blood bank regulations require it.
            </p>
        ),
    },
    // HemoQuest & Rare Blood Network
    {
        id: "hemoquest",
        group: FEATURES,
        title: "What is HemoQuest?",
        content: (
            <p>
                HemoQuest rewards regular donors with ranks, badges and streaks,
                and shows the lives your donations helped. It counts only real
                donations recorded by blood banks.
            </p>
        ),
    },
    {
        id: "squads",
        group: FEATURES,
        title: "What are squads?",
        content: (
            <p>
                Teams of friends, classmates or colleagues who donate together
                and climb the <Link href="/quest/leaderboard">leaderboard</Link>{" "}
                as a group. Create one or join with an invite in{" "}
                <Link href="/quest/squads">Squads</Link>.
            </p>
        ),
    },
    {
        id: "rare-network",
        group: FEATURES,
        title: "What is the Rare Blood Network?",
        content: (
            <p>
                A register of donors with rare blood types. Once a blood bank
                verifies your lab report, you may be contacted when a patient
                urgently needs your type.
            </p>
        ),
    },
    {
        id: "rare-network-join",
        group: FEATURES,
        title: "How do I join, or take a break?",
        content: (
            <p>
                Upload your lab report in{" "}
                <Link href="/rare-network/register">Register</Link>. To limit
                contact or pause, use the network&apos;s{" "}
                <Link href="/rare-network/settings">settings</Link>.
            </p>
        ),
    },
];

export default function FaqPage() {
    return (
        <DocPage
            title="Frequently asked questions"
            intro={
                <p>
                    Answers about donating blood, raising requests and using
                    Haema. Can&apos;t find what you need?{" "}
                    <Link
                        href="/contact"
                        className="text-primary underline underline-offset-2"
                    >
                        Contact us
                    </Link>
                    .
                </p>
            }
            sections={sections}
        />
    );
}
