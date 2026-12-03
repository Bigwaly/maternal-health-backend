
import cron from "node-cron";
import { runReminderCycle } from "./reminder.service.js";

let isRunning = false;

const executeReminderCycle = async () => {
  if (isRunning) {
    return;
  }

  isRunning = true;

  try {
    await runReminderCycle();
  } catch (error) {
    console.error("Reminder scheduler error:", error.message);
  } finally {
    isRunning = false;
  }
};

export const startReminderScheduler = () => {
  console.log("Starting MamaCare+ reminder scheduler...");

  // Run once immediately when the server starts.
  executeReminderCycle();

  // Then run every minute.
  cron.schedule("* * * * *", executeReminderCycle);

  console.log("Reminder scheduler is active.");
};
