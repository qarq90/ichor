import type { Metadata } from "next";
import Link from "next/link";
import { DocPage, type DocSection } from "@/components/doc-page/doc-page";

export const metadata: Metadata = {
    title: "Terms of use",
    description: "The terms that apply when you use Haema.",
};

const BASICS = "The basics";
const ACCOUNT = "Your account";
const FEATURES = "Using Haema";
const CONTENT = "Conduct & content";
const RESPONSIBILITIES = "Responsibilities";
const LEGAL = "Legal";

const sections: DocSection[] = [
    {
        id: "acceptance",
        group: BASICS,
        title: "Accepting these terms",
        content: (
            <>
                <p>
                    These terms are an agreement between you and Haema. They apply whenever you
                    use the Haema website or mobile app, whether or not you have an account.
                </p>
                <p>
                    By creating an account, raising a request, booking a slot or otherwise using
                    Haema, you agree to these terms and to our{" "}
                    <Link href="/privacy">privacy policy</Link>. If you don&apos;t agree, please
                    don&apos;t use the service.
                </p>
                <p>
                    If you use Haema on behalf of a blood bank, hospital or clinic, you confirm
                    that you are allowed to accept these terms for that organisation.
                </p>
            </>
        ),
    },
    {
        id: "definitions",
        group: BASICS,
        title: "Words we use",
        content: (
            <ul>
                <li>
                    <strong>Donor:</strong> anyone who registers to give blood or is listed as
                    available to donate.
                </li>
                <li>
                    <strong>Requester:</strong> a patient, family member or carer who raises a
                    blood request on Haema.
                </li>
                <li>
                    <strong>Blood bank:</strong> a licensed blood centre that uses Haema to
                    manage stock, verify requests and record donations.
                </li>
                <li>
                    <strong>Camp:</strong> a temporary donation event run by a blood bank.
                </li>
                <li>
                    <strong>Doctor:</strong> a registered medical practitioner who offers
                    appointments through Haema.
                </li>
                <li>
                    <strong>Unit:</strong> one bag of blood or a blood component, such as red
                    cells, plasma or platelets.
                </li>
            </ul>
        ),
    },
    {
        id: "the-service",
        group: BASICS,
        title: "What Haema does",
        content: (
            <>
                <p>Haema helps donors, patients and blood banks find each other quickly. You can:</p>
                <ul>
                    <li>find blood banks and camps, and see their live stock by blood group;</li>
                    <li>raise a blood request and follow its progress in real time;</li>
                    <li>get alerts for nearby requests that match your blood group;</li>
                    <li>check whether you can donate, and book a donation slot;</li>
                    <li>follow where your donated blood went with Drop Trace;</li>
                    <li>book appointments with doctors;</li>
                    <li>earn ranks and badges with HemoQuest, and join the Rare Blood Network.</li>
                </ul>
                <p>
                    Haema is a coordination tool. It does not collect, test, store, transport or
                    supply blood. Blood banks and hospitals do that, under their own licences and
                    rules.
                </p>
            </>
        ),
    },
    {
        id: "not-medical-advice",
        group: BASICS,
        title: "Not medical advice",
        content: (
            <>
                <p>
                    Eligibility checks, compatibility charts, articles and quiz answers on Haema
                    follow general NBTC guidance and are for information only. They are{" "}
                    <strong>not medical advice</strong>, and they don&apos;t replace an
                    examination by a qualified professional.
                </p>
                <p>
                    Staff at the blood bank or hospital always make the final decision on whether
                    you can donate, and on which blood a patient receives. A result on Haema that
                    says you are eligible does not guarantee you can donate on the day.
                </p>
                <h4>In an emergency</h4>
                <p>
                    Haema is not an emergency service. If someone&apos;s life is at risk, call{" "}
                    <strong>112</strong> or go to the nearest hospital straight away. Don&apos;t
                    wait for a response on Haema.
                </p>
            </>
        ),
    },
    {
        id: "who-can-use",
        group: ACCOUNT,
        title: "Who can use Haema",
        content: (
            <>
                <p>
                    You must be at least 18 years old to create an account. A parent or guardian
                    can raise a request on behalf of a patient under 18.
                </p>
                <p>
                    Donating blood has its own requirements, such as being aged 18–65, weighing
                    at least 45 kg and waiting long enough since your last donation. The blood
                    bank checks these before you donate.
                </p>
                <p>
                    Blood bank and doctor accounts are created only after Haema or the blood bank
                    has checked the person&apos;s role.
                </p>
            </>
        ),
    },
    {
        id: "accounts",
        group: ACCOUNT,
        title: "Account rules",
        content: (
            <>
                <ul>
                    <li>Create one account per person, in your own name.</li>
                    <li>
                        Give accurate details, especially your name, phone number and blood
                        group, and keep them up to date.
                    </li>
                    <li>
                        Keep your sign-in details private. You are responsible for anything done
                        through your account.
                    </li>
                    <li>
                        Tell us straight away if you think someone else has used your account.
                    </li>
                </ul>
                <p>
                    Sign-in is handled by a trusted provider. If you sign in with Google or
                    another account, that provider&apos;s terms also apply to how you sign in.
                </p>
            </>
        ),
    },
    {
        id: "donor-profile",
        group: ACCOUNT,
        title: "Your donor profile",
        content: (
            <>
                <p>
                    Your blood group, date of birth, gender, weight and last donation date are
                    used to match you with requests and to work out when you can next donate.
                    Wrong details can send alerts to the wrong people, or suggest you are
                    eligible when you are not.
                </p>
                <p>
                    If you aren&apos;t able to donate for a while (for example, after an illness,
                    a tattoo or travel), turn off donor availability in{" "}
                    <Link href="/settings">Settings</Link>. You can turn it back on at any time.
                </p>
            </>
        ),
    },
    {
        id: "blood-requests",
        group: FEATURES,
        title: "Blood requests",
        content: (
            <>
                <p>When you raise a request, you agree that:</p>
                <ul>
                    <li>it is for a real patient who needs blood now or for a planned procedure;</li>
                    <li>
                        the requisition slip you upload was issued by the treating hospital and
                        has not been changed;
                    </li>
                    <li>
                        the urgency you choose is honest. Mark a request critical only if a delay
                        puts the patient&apos;s life at risk.
                    </li>
                </ul>
                <h4>What happens next</h4>
                <p>
                    Blood bank staff check each request before they reserve or issue units. They
                    may ask for more information, or reject a request that can&apos;t be verified.
                    Compatible donors nearby are alerted, but they choose freely whether to help.
                </p>
                <h4>No guarantee of supply</h4>
                <p>
                    Raising a request does not guarantee that blood will be found, or found in
                    time. Keep looking through the hospital and other channels as well.
                </p>
                <h4>Charges</h4>
                <p>
                    Haema never charges for blood or for using the request service. Blood banks
                    may charge their own processing fees, which they set and collect themselves.
                </p>
                <p>False or misleading requests lead to the account being suspended.</p>
            </>
        ),
    },
    {
        id: "donations",
        group: FEATURES,
        title: "Donations and bookings",
        content: (
            <>
                <p>
                    You can book a slot at a blood bank or camp. Your booking includes a QR code
                    that staff scan when you arrive.
                </p>
                <ul>
                    <li>
                        A booking does not guarantee you can donate. Staff check your health on
                        the day and may defer you, temporarily or permanently.
                    </li>
                    <li>
                        Answer the pre-donation questions honestly. Your answers protect both you
                        and the patient who receives your blood.
                    </li>
                    <li>
                        Cancel or reschedule a booking you can&apos;t attend, so the slot can go to
                        someone else. Repeatedly missing bookings may limit future bookings.
                    </li>
                </ul>
                <p>
                    Donation records, including vitals and the units your donation became, are
                    created by blood bank staff, not by Haema.
                </p>
            </>
        ),
    },
    {
        id: "appointments",
        group: FEATURES,
        title: "Doctor appointments",
        content: (
            <>
                <p>
                    Doctors on Haema are independent professionals. Haema provides the booking,
                    video calling and document sharing tools; the medical advice, notes and
                    prescriptions come from the doctor, who is responsible for them.
                </p>
                <ul>
                    <li>Appointments are not for emergencies.</li>
                    <li>
                        Share accurate information and relevant reports, so the doctor can advise
                        you properly.
                    </li>
                    <li>
                        Cancel in good time if you can&apos;t attend. Doctors may set their own
                        cancellation rules.
                    </li>
                    <li>Ratings and reviews must be honest and based on your own appointment.</li>
                </ul>
            </>
        ),
    },
    {
        id: "drop-trace",
        group: FEATURES,
        title: "Drop Trace and thank-you notes",
        content: (
            <>
                <p>
                    Drop Trace shows how your donated unit was tested, separated and used, based
                    on events recorded by blood banks. Recipients may send thank-you notes.
                </p>
                <p>
                    To protect patients, Drop Trace never shows who received your blood, and
                    thank-you notes are checked by blood bank staff before you see them. Notes
                    must not include names, phone numbers or other identifying details.
                </p>
            </>
        ),
    },
    {
        id: "hemoquest",
        group: FEATURES,
        title: "HemoQuest",
        content: (
            <>
                <p>
                    HemoQuest ranks, badges, streaks and squads celebrate regular donation. They
                    are based only on donations recorded by blood banks.
                </p>
                <ul>
                    <li>Points and badges have no cash value and can&apos;t be exchanged or sold.</li>
                    <li>
                        Never donate more often than is safe to climb a leaderboard. The minimum
                        gap between donations always applies.
                    </li>
                    <li>We may correct ranks or remove squads that break these terms.</li>
                </ul>
            </>
        ),
    },
    {
        id: "rare-blood-network",
        group: FEATURES,
        title: "Rare Blood Network",
        content: (
            <>
                <p>
                    The Rare Blood Network lists donors with rare blood types who agree to be
                    contacted in urgent cases. To join, you upload a lab report that a blood bank
                    verifies.
                </p>
                <ul>
                    <li>
                        By joining, you agree that blood banks can alert you when a patient
                        urgently needs your type, even outside your usual notification settings.
                    </li>
                    <li>You are never obliged to accept an alert.</li>
                    <li>
                        You can limit how often you are contacted, pause your membership, or
                        leave the network at any time.
                    </li>
                </ul>
            </>
        ),
    },
    {
        id: "acceptable-use",
        group: CONTENT,
        title: "Acceptable use",
        content: (
            <>
                <p>You agree not to:</p>
                <ul>
                    <li>sell, buy, or ask for payment or favours in return for blood or donations;</li>
                    <li>contact donors outside Haema before blood bank staff confirm a match;</li>
                    <li>harass, threaten or discriminate against donors, recipients, doctors or staff;</li>
                    <li>post false medical information, or impersonate another person or organisation;</li>
                    <li>upload documents you are not entitled to share;</li>
                    <li>
                        copy, scrape, overload or try to break into the service, or get around its
                        security or rate limits;
                    </li>
                    <li>use Haema for advertising or anything unrelated to blood donation and care.</li>
                </ul>
                <p>
                    We may remove content, limit features or suspend accounts that break these
                    rules, and report illegal activity to the authorities.
                </p>
            </>
        ),
    },
    {
        id: "your-content",
        group: CONTENT,
        title: "What you post",
        content: (
            <>
                <p>
                    You keep ownership of what you post, such as thank-you notes, squad names,
                    reviews and uploaded documents.
                </p>
                <p>
                    You allow Haema to store, process and show that content within the service,
                    only as needed to run it. For example, a requisition slip is shown to the
                    blood bank staff who verify your request.
                </p>
                <p>
                    You are responsible for what you post. We may remove content that breaks
                    these terms or the law.
                </p>
            </>
        ),
    },
    {
        id: "our-content",
        group: CONTENT,
        title: "Our content",
        content: (
            <>
                <p>
                    The Haema name, design, software and our own written content belong to
                    Haema. You may share links to our pages, but don&apos;t copy or reuse them in
                    other products without permission.
                </p>
                <p>
                    Blog articles written by doctors are their own views and are for general
                    information. They remain the property of their authors.
                </p>
            </>
        ),
    },
    {
        id: "third-parties",
        group: RESPONSIBILITIES,
        title: "Services we rely on",
        content: (
            <p>
                Haema uses other services to work, such as sign-in, maps, secure file storage
                and video calls. Those services have their own terms. We choose them carefully,
                but we are not responsible for their outages or the content of external sites
                we link to.
            </p>
        ),
    },
    {
        id: "availability",
        group: RESPONSIBILITIES,
        title: "Keeping Haema running",
        content: (
            <p>
                We aim to keep Haema available at all times, but it may sometimes be slow or
                unavailable for maintenance, updates or reasons outside our control. We may
                change, add or remove features as the service develops.
            </p>
        ),
    },
    {
        id: "liability",
        group: RESPONSIBILITIES,
        title: "Limits of our liability",
        content: (
            <>
                <p>
                    Haema is provided &quot;as is&quot;. We work hard to keep stock levels,
                    eligibility dates and updates accurate, but we can&apos;t promise they are
                    always complete, correct or up to date. Always confirm with the blood bank
                    before you travel.
                </p>
                <p>
                    As far as the law allows, Haema is not liable for decisions made by blood
                    banks, hospitals or doctors, for the actions of other users, or for losses
                    caused by delays or unavailable stock. Nothing in these terms limits
                    liability that can&apos;t be limited by law.
                </p>
            </>
        ),
    },
    {
        id: "termination",
        group: RESPONSIBILITIES,
        title: "Suspending or closing accounts",
        content: (
            <>
                <p>
                    You can close your account at any time from{" "}
                    <Link href="/settings">Settings</Link>. Some records, such as donations
                    recorded by a blood bank, may be kept where regulations require it. See our{" "}
                    <Link href="/privacy#retention">privacy policy</Link>.
                </p>
                <p>
                    We may suspend or close accounts that break these terms or put others at
                    risk. Where we can, we&apos;ll tell you why and give you a chance to respond.
                </p>
            </>
        ),
    },
    {
        id: "governing-law",
        group: LEGAL,
        title: "Governing law",
        content: (
            <p>
                These terms are governed by the laws of India. If a dispute arises, please
                contact us first; most problems can be solved quickly and informally.
            </p>
        ),
    },
    {
        id: "changes",
        group: LEGAL,
        title: "Changes to these terms",
        content: (
            <p>
                We may update these terms as Haema changes or the law changes. The date at the
                top of this page shows when they last changed. If a change is significant,
                we&apos;ll tell you in the app before it takes effect. If you keep using Haema
                after that, the new terms apply.
            </p>
        ),
    },
    {
        id: "contact",
        group: LEGAL,
        title: "Contact us",
        content: (
            <p>
                Questions about these terms, or want to report misuse?{" "}
                <Link href="/contact">Get in touch</Link>.
            </p>
        ),
    },
];

export default function TermsPage() {
    return (
        <DocPage
            title="Terms of use"
            updated="4 December 2026"
            intro={
                <p>
                    These terms explain how Haema works, what you can expect from us, and what we
                    expect from everyone who uses it. Please read them alongside our{" "}
                    <Link href="/privacy" className="text-primary underline underline-offset-2">
                        privacy policy
                    </Link>
                    .
                </p>
            }
            sections={sections}
        />
    );
}
