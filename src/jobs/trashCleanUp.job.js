// Schedules the cleanup to run automatically

import cron from "node-cron";
import { cleanupExpiredTrash } from "../services/trashCleanUp.service.js";

let cleanupRunning = false;

export const startTrashCleanupJob = () => {
    const schedule = process.env.TRASH_CLEANUP_SCHEDULE || "0 0 * * *";

    if (!cron.validate(schedule)) {
        throw new Error("Invalid TRASH_CLEANUP_SCHEDULE configuration");
    }

    console.log("CloudVault Trash cleanup scheduler started.");

    const runCleanup = async () => {
        if (cleanupRunning) {
            console.log("Trash cleanup already running. Skipping.");
            return;
        }

        cleanupRunning = true;

        try {
            await cleanupExpiredTrash();
        } catch (err) {
            console.error("Trash cleanup job failed:", err);
        } finally {
            cleanupRunning = false;
        }
    };

    // Run once when the application starts.
    runCleanup();

    // Schedule subsequent cleanup operations.
    return cron.schedule(schedule, runCleanup);
};
