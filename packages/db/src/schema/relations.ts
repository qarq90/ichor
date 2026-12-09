import { relations } from "drizzle-orm";
import { appointments } from "./appointments";
import { auditLogs } from "./audit";
import { bankMembers, bloodBanks } from "./banks";
import { blogPosts } from "./blog";
import { campSlots, camps } from "./camps";
import { healthQuestionnaires } from "./health";
import { doctorAppointments, doctorAvailability, doctors, prescriptions } from "./doctors";
import { donations } from "./donations";
import { inventoryUnits, unitEvents } from "./inventory";
import { notifications } from "./notifications";
import { badges, questPoints, squadMembers, squads, userBadges } from "./quest";
import { rareBloodTypes, rareDonors } from "./rare";
import { contactMessages } from "./support";
import { bloodRequests, documents, requestResponses } from "./requests";
import { dataExports, donorProfiles, pushTokens, userSettings, users } from "./users";

/*
 * Relations for Drizzle's query API (db.query.*). They don't change the database; the
 * foreign keys are on the columns. Where a table points at `users` twice, `relationName`
 * says which link is which.
 */

export const usersRelations = relations(users, ({ one, many }) => ({
    donorProfile: one(donorProfiles),
    healthQuestionnaire: one(healthQuestionnaires),
    settings: one(userSettings),
    pushTokens: many(pushTokens),
    dataExports: many(dataExports),
    bankMemberships: many(bankMembers),
    donations: many(donations, { relationName: "donor" }),
    requests: many(bloodRequests, { relationName: "requester" }),
    responses: many(requestResponses),
    appointments: many(appointments),
    doctorAppointments: many(doctorAppointments),
    notifications: many(notifications),
    badges: many(userBadges),
    points: many(questPoints),
    squads: many(squadMembers),
    rareTypes: many(rareDonors),
}));

export const donorProfilesRelations = relations(donorProfiles, ({ one }) => ({
    user: one(users, { fields: [donorProfiles.userId], references: [users.id] }),
    bloodGroupConfirmedBy: one(bloodBanks, {
        fields: [donorProfiles.bloodGroupConfirmedByBankId],
        references: [bloodBanks.id],
        relationName: "confirmedGroup",
    }),
    lastDonationSetBy: one(bloodBanks, {
        fields: [donorProfiles.lastDonationSetByBankId],
        references: [bloodBanks.id],
        relationName: "setLastDonation",
    }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
    user: one(users, { fields: [userSettings.userId], references: [users.id] }),
}));

export const pushTokensRelations = relations(pushTokens, ({ one }) => ({
    user: one(users, { fields: [pushTokens.userId], references: [users.id] }),
}));

export const dataExportsRelations = relations(dataExports, ({ one }) => ({
    user: one(users, { fields: [dataExports.userId], references: [users.id] }),
}));

export const bloodBanksRelations = relations(bloodBanks, ({ many }) => ({
    members: many(bankMembers),
    units: many(inventoryUnits),
    donations: many(donations),
    appointments: many(appointments),
    requests: many(bloodRequests),
    camps: many(camps),
    doctors: many(doctors),
    confirmedGroups: many(donorProfiles, { relationName: "confirmedGroup" }),
    setLastDonations: many(donorProfiles, { relationName: "setLastDonation" }),
}));

export const bankMembersRelations = relations(bankMembers, ({ one }) => ({
    bank: one(bloodBanks, { fields: [bankMembers.bankId], references: [bloodBanks.id] }),
    user: one(users, { fields: [bankMembers.userId], references: [users.id] }),
}));

export const donationsRelations = relations(donations, ({ one, many }) => ({
    donor: one(users, { fields: [donations.donorId], references: [users.id], relationName: "donor" }),
    recordedBy: one(users, {
        fields: [donations.recordedById],
        references: [users.id],
        relationName: "recorder",
    }),
    bank: one(bloodBanks, { fields: [donations.bankId], references: [bloodBanks.id] }),
    camp: one(camps, { fields: [donations.campId], references: [camps.id] }),
    appointment: one(appointments, { fields: [donations.appointmentId], references: [appointments.id] }),
    units: many(inventoryUnits),
}));

export const inventoryUnitsRelations = relations(inventoryUnits, ({ one, many }) => ({
    bank: one(bloodBanks, { fields: [inventoryUnits.bankId], references: [bloodBanks.id] }),
    donation: one(donations, { fields: [inventoryUnits.donationId], references: [donations.id] }),
    request: one(bloodRequests, { fields: [inventoryUnits.requestId], references: [bloodRequests.id] }),
    events: many(unitEvents),
}));

export const unitEventsRelations = relations(unitEvents, ({ one }) => ({
    unit: one(inventoryUnits, { fields: [unitEvents.unitId], references: [inventoryUnits.id] }),
    bank: one(bloodBanks, { fields: [unitEvents.bankId], references: [bloodBanks.id] }),
    actor: one(users, { fields: [unitEvents.actorId], references: [users.id] }),
}));

export const bloodRequestsRelations = relations(bloodRequests, ({ one, many }) => ({
    requester: one(users, {
        fields: [bloodRequests.requesterId],
        references: [users.id],
        relationName: "requester",
    }),
    reviewedBy: one(users, {
        fields: [bloodRequests.reviewedById],
        references: [users.id],
        relationName: "reviewer",
    }),
    bank: one(bloodBanks, { fields: [bloodRequests.bankId], references: [bloodBanks.id] }),
    responses: many(requestResponses),
    units: many(inventoryUnits),
    documents: many(documents),
}));

export const requestResponsesRelations = relations(requestResponses, ({ one }) => ({
    request: one(bloodRequests, { fields: [requestResponses.requestId], references: [bloodRequests.id] }),
    donor: one(users, { fields: [requestResponses.donorId], references: [users.id] }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
    owner: one(users, { fields: [documents.ownerId], references: [users.id], relationName: "owner" }),
    verifiedBy: one(users, {
        fields: [documents.verifiedById],
        references: [users.id],
        relationName: "verifier",
    }),
    request: one(bloodRequests, { fields: [documents.requestId], references: [bloodRequests.id] }),
}));

export const campsRelations = relations(camps, ({ one, many }) => ({
    bank: one(bloodBanks, { fields: [camps.bankId], references: [bloodBanks.id] }),
    slots: many(campSlots),
    appointments: many(appointments),
}));

export const campSlotsRelations = relations(campSlots, ({ one, many }) => ({
    camp: one(camps, { fields: [campSlots.campId], references: [camps.id] }),
    appointments: many(appointments),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
    donor: one(users, { fields: [appointments.donorId], references: [users.id] }),
    bank: one(bloodBanks, { fields: [appointments.bankId], references: [bloodBanks.id] }),
    camp: one(camps, { fields: [appointments.campId], references: [camps.id] }),
    campSlot: one(campSlots, { fields: [appointments.campSlotId], references: [campSlots.id] }),
}));

export const doctorsRelations = relations(doctors, ({ one, many }) => ({
    user: one(users, { fields: [doctors.userId], references: [users.id] }),
    bank: one(bloodBanks, { fields: [doctors.bankId], references: [bloodBanks.id] }),
    availability: many(doctorAvailability),
    appointments: many(doctorAppointments),
}));

export const doctorAvailabilityRelations = relations(doctorAvailability, ({ one }) => ({
    doctor: one(doctors, { fields: [doctorAvailability.doctorId], references: [doctors.id] }),
}));

export const doctorAppointmentsRelations = relations(doctorAppointments, ({ one, many }) => ({
    doctor: one(doctors, { fields: [doctorAppointments.doctorId], references: [doctors.id] }),
    patient: one(users, { fields: [doctorAppointments.patientId], references: [users.id] }),
    prescriptions: many(prescriptions),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
    appointment: one(doctorAppointments, {
        fields: [prescriptions.doctorAppointmentId],
        references: [doctorAppointments.id],
    }),
    document: one(documents, { fields: [prescriptions.documentId], references: [documents.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
    user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const blogPostsRelations = relations(blogPosts, ({ one }) => ({
    author: one(users, { fields: [blogPosts.authorId], references: [users.id] }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
    holders: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
    user: one(users, { fields: [userBadges.userId], references: [users.id] }),
    badge: one(badges, { fields: [userBadges.badgeId], references: [badges.id] }),
}));

export const questPointsRelations = relations(questPoints, ({ one }) => ({
    user: one(users, { fields: [questPoints.userId], references: [users.id] }),
    donation: one(donations, { fields: [questPoints.donationId], references: [donations.id] }),
}));

export const squadsRelations = relations(squads, ({ many }) => ({
    members: many(squadMembers),
}));

export const squadMembersRelations = relations(squadMembers, ({ one }) => ({
    squad: one(squads, { fields: [squadMembers.squadId], references: [squads.id] }),
    user: one(users, { fields: [squadMembers.userId], references: [users.id] }),
}));

export const rareBloodTypesRelations = relations(rareBloodTypes, ({ many }) => ({
    donors: many(rareDonors),
}));

export const rareDonorsRelations = relations(rareDonors, ({ one }) => ({
    user: one(users, { fields: [rareDonors.userId], references: [users.id] }),
    rareType: one(rareBloodTypes, { fields: [rareDonors.rareTypeId], references: [rareBloodTypes.id] }),
    confirmedBy: one(bloodBanks, { fields: [rareDonors.confirmedByBankId], references: [bloodBanks.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
    actor: one(users, { fields: [auditLogs.actorId], references: [users.id] }),
}));

export const healthQuestionnairesRelations = relations(healthQuestionnaires, ({ one }) => ({
    user: one(users, { fields: [healthQuestionnaires.userId], references: [users.id] }),
}));

export const contactMessagesRelations = relations(contactMessages, ({ one }) => ({
    user: one(users, { fields: [contactMessages.userId], references: [users.id] }),
}));
