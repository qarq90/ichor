import type { RequestHandler } from "express";
import { CONTACT_MESSAGE_STATUSES, donorSearchSchema, type ContactMessageStatus } from "@haema/shared";
import { AppError } from "../lib/app-error";
import { clerkUserId } from "../middleware/auth";
import { listContactMessages, setContactMessageStatus } from "../services/admin-contact";
import { getDonor, searchDonors } from "../services/admin-donors";
import { getStaffMe, getStaffNotifications, myAuditLog, saveStaffNotifications } from "../services/staff";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function idParam(value: unknown): string {
    if (typeof value !== "string" || !UUID.test(value)) throw new AppError(404, "not_found", "Not found.");
    return value;
}

function pageParam(value: unknown): number {
    const n = Number.parseInt(String(value ?? "1"), 10);
    return Number.isFinite(n) && n > 0 ? n : 1;
}

/** GET /admin/me */
export const getAdminMe: RequestHandler = async (req, res) => {
    res.json({ data: await getStaffMe(clerkUserId(req)) });
};

/** GET /admin/contact-messages?status=new&page=1 */
export const getContactMessages: RequestHandler = async (req, res) => {
    const raw = req.query.status;
    const status = CONTACT_MESSAGE_STATUSES.includes(raw as ContactMessageStatus) ? (raw as ContactMessageStatus) : undefined;
    res.json({ data: await listContactMessages(status, pageParam(req.query.page)) });
};

/** PATCH /admin/contact-messages/:id */
export const patchContactMessage: RequestHandler = async (req, res) => {
    const { status } = req.body as { status: ContactMessageStatus };
    res.json({ data: await setContactMessageStatus(clerkUserId(req), idParam(req.params.id), status) });
};

/** GET /admin/donors?q=&bloodGroup=&city=&page= */
export const getDonors: RequestHandler = async (req, res) => {
    const parsed = donorSearchSchema.safeParse(req.query);
    if (!parsed.success) throw new AppError(400, "invalid_input", "Check the search filters.");
    res.json({ data: await searchDonors(parsed.data) });
};

/** GET /admin/donors/:id */
export const getDonorRecord: RequestHandler = async (req, res) => {
    res.json({ data: await getDonor(clerkUserId(req), idParam(req.params.id)) });
};

/** GET /admin/settings/notifications */
export const getMyStaffNotifications: RequestHandler = async (req, res) => {
    res.json({ data: await getStaffNotifications(clerkUserId(req)) });
};

/** PUT /admin/settings/notifications */
export const putMyStaffNotifications: RequestHandler = async (req, res) => {
    res.json({ data: await saveStaffNotifications(clerkUserId(req), req.body) });
};

/** GET /admin/audit?page= */
export const getMyAudit: RequestHandler = async (req, res) => {
    res.json({ data: await myAuditLog(clerkUserId(req), pageParam(req.query.page)) });
};
