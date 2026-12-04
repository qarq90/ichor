import type { Metadata } from "next";
import Link from "next/link";
import { DocPage, type DocSection } from "@/components/doc-page/doc-page";

export const metadata: Metadata = {
    title: "About",
    description: "Why Haema exists and how it connects donors, patients and blood banks.",
};

const WHY = "Why Haema";
const AUDIENCE = "Who it's for";
const TRUST = "Trust & safety";
const PROJECT = "Behind Haema";

const sections: DocSection[] = [
    {
        id: "mission",
        group: WHY,
        title: "Our mission",
        content: (
            <>
                <p>
                    Make sure no patient waits for blood because the right donor or the right unit
                    couldn&apos;t be found in time.
                </p>
                <p>
                    Haema brings the people and places involved in a blood donation onto one
                    platform: donors, patients and their families, blood banks and doctors. Each
                    sees what they need, when they need it.
                </p>
            </>
        ),
    },
    {
        id: "the-problem",
        group: WHY,
        title: "The problem",
        content: (
            <>
                <p>
                    When a patient needs blood, families often search across hospitals, blood
                    banks and social media at once. Every hour of searching matters, and the
                    search itself is hard:
                </p>
                <ul>
                    <li>
                        <strong>Stock is scattered.</strong> There is rarely one place to see which
                        blood bank has the right group and component right now.
                    </li>
                    <li>
                        <strong>Donors are hard to reach.</strong> Willing donors exist, but
                        appeals shared on social media reach the wrong people, or arrive too late.
                    </li>
                    <li>
                        <strong>Appeals go stale.</strong> Messages keep circulating long after the
                        need has been met, and new ones are lost in the noise.
                    </li>
                    <li>
                        <strong>Donors&apos; details get exposed.</strong> Phone numbers shared in
                        public appeals lead to unwanted calls.
                    </li>
                    <li>
                        <strong>Units expire.</strong> Platelets last only five days, so poor
                        visibility means blood can go to waste while patients wait elsewhere.
                    </li>
                </ul>
            </>
        ),
    },
    {
        id: "principles",
        group: WHY,
        title: "What we believe",
        content: (
            <>
                <h4>Speed matters</h4>
                <p>
                    Alerts go only to donors who can actually help, so the right people hear about
                    a request first.
                </p>
                <h4>Privacy is not optional</h4>
                <p>
                    Health information is sensitive. We collect only what we need, never show a
                    donor&apos;s phone number or exact location to other users, and encrypt every
                    uploaded document.
                </p>
                <h4>Blood banks decide</h4>
                <p>
                    Haema helps people find each other, but trained staff always verify requests
                    and make the final medical decisions.
                </p>
                <h4>Every donation counts</h4>
                <p>
                    Donors should see the difference they make. Drop Trace and HemoQuest show it,
                    while keeping patients anonymous.
                </p>
            </>
        ),
    },
    {
        id: "how-it-works",
        group: WHY,
        title: "How Haema works",
        content: (
            <ol>
                <li>
                    <strong>A request is raised.</strong> A patient or family member enters the
                    patient&apos;s details, the hospital, the blood group and component, and
                    uploads the hospital&apos;s requisition slip.
                </li>
                <li>
                    <strong>Compatible donors are alerted.</strong> Donors in the same city whose
                    blood group is compatible get an alert straight away, with push
                    notifications for urgent and critical requests.
                </li>
                <li>
                    <strong>Donors respond.</strong> They offer to donate from the alert. The
                    requester sees each donor&apos;s first name and approximate distance.
                </li>
                <li>
                    <strong>The blood bank verifies.</strong> Staff check the requisition slip,
                    approve the request, and reserve or issue units from stock.
                </li>
                <li>
                    <strong>Everyone stays updated.</strong> Status changes appear in real time
                    for the requester, the donors and the blood bank.
                </li>
            </ol>
        ),
    },
    {
        id: "for-donors",
        group: AUDIENCE,
        title: "For donors",
        content: (
            <ul>
                <li>
                    Check if you can donate with a{" "}
                    <Link href="/eligibility">quick eligibility check</Link>, and see a countdown
                    to your next eligible date.
                </li>
                <li>Get alerts for compatible requests near you, and offer to help in a tap.</li>
                <li>Book a slot at a blood bank or a donation camp, and check in with a QR code.</li>
                <li>Follow each donated unit with Drop Trace.</li>
                <li>Earn ranks and badges, and donate with friends in HemoQuest squads.</li>
                <li>Turn availability off whenever you need a break.</li>
            </ul>
        ),
    },
    {
        id: "for-patients",
        group: AUDIENCE,
        title: "For patients and families",
        content: (
            <ul>
                <li>Raise a request in a few steps and follow its progress live.</li>
                <li>See which blood banks nearby have your blood group in stock.</li>
                <li>See who has offered to donate, without anyone&apos;s privacy being exposed.</li>
                <li>Book appointments with doctors, including video consultations.</li>
                <li>Send an anonymous thank-you note to the donors who helped.</li>
            </ul>
        ),
    },
    {
        id: "for-blood-banks",
        group: AUDIENCE,
        title: "For blood banks",
        content: (
            <ul>
                <li>Verify requests, check requisition slips, and approve or reject them.</li>
                <li>
                    Manage inventory unit by unit, issued first-expiring-first-out, with alerts for
                    low stock and units close to expiry.
                </li>
                <li>Check donors in, record donations and vitals, and create units in one step.</li>
                <li>Run donation drives and camps, with venues and bookable slots.</li>
                <li>Verify rare blood donors and send alerts to the Rare Blood Network.</li>
                <li>See demand forecasts and suggestions for moving stock between banks.</li>
            </ul>
        ),
    },
    {
        id: "for-doctors",
        group: AUDIENCE,
        title: "For doctors",
        content: (
            <ul>
                <li>Set availability and manage an agenda of appointments.</li>
                <li>See shared reports, and add notes and prescriptions after each visit.</li>
                <li>Write articles for the Haema blog to help donors and patients.</li>
            </ul>
        ),
    },
    {
        id: "privacy-security",
        group: TRUST,
        title: "Privacy and security",
        content: (
            <>
                <ul>
                    <li>Requesters see a donor&apos;s first name and approximate distance only.</li>
                    <li>Contact details are shared only after blood bank staff confirm a match.</li>
                    <li>Uploaded documents are encrypted before they are stored.</li>
                    <li>People see only the data their role needs, and admin actions are logged.</li>
                </ul>
                <p>
                    Read the full <Link href="/privacy">privacy policy</Link>.
                </p>
            </>
        ),
    },
    {
        id: "safety",
        group: TRUST,
        title: "Safety first",
        content: (
            <p>
                Haema&apos;s eligibility guidance follows general NBTC guidelines, but it is not
                medical advice. Blood bank staff always make the final decision on donating and
                receiving blood. In an emergency, call 112. Read our{" "}
                <Link href="/terms">terms</Link> for more.
            </p>
        ),
    },
    {
        id: "the-project",
        group: PROJECT,
        title: "The project",
        content: (
            <>
                <p>
                    Haema is a final-year project. It is made up of a web app and a mobile app for
                    donors and patients, and a web app for blood banks and doctors, all sharing
                    one backend with real-time updates.
                </p>
                <p>
                    Questions, feedback or want to bring Haema to your blood bank?{" "}
                    <Link href="/contact">Get in touch</Link>.
                </p>
            </>
        ),
    },
];

export default function AboutPage() {
    return (
        <DocPage
            title="About Haema"
            intro={
                <p>
                    Haema connects blood donors, people who need blood, blood banks and doctors, in
                    real time.
                </p>
            }
            sections={sections}
        />
    );
}
