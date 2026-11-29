export function formatDate(date) {
  if (!date) {
    return "";
  }
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
}

export function daysLeftText(daysLeft) {
  if (daysLeft === null || daysLeft === undefined) return "No deadline set";
  if (daysLeft < 0) return "Deadline passed";
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "1 day left";
  return daysLeft + " days left";
}

export function deadlineBadgeClass(daysLeft) {
  if (daysLeft === null || daysLeft === undefined) return "badge badge-none";
  if (daysLeft <= 7) return "badge badge-no";
  if (daysLeft <= 30) return "badge badge-partial";
  return "badge badge-yes";
}

export function todayText() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}
