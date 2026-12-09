const plural = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;

// whole days -> "3 days", "1 week", "2 months", "1 year"
function fromDays(days) {
  if (days < 7) return plural(days, "day");
  if (days < 30) return plural(Math.floor(days / 7), "week");
  if (days < 365) return plural(Math.floor(days / 30), "month");
  return plural(Math.floor(days / 365), "year");
}

// task needs: task_complete_date ("YYYY-MM-DD") and is_locked
export function timeLeft(task, now = new Date()) {
  if (!task?.task_complete_date || task.is_locked) return { text: "—", overdue: false };

  const [y, m, d] = task.task_complete_date.slice(0, 10).split("-").map(Number);
  const dueEnd = new Date(y, m - 1, d, 23, 59, 59, 999); // the task is due at the end of that day
  const diff = dueEnd - now;

  if (diff >= 0) {
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return { text: plural(Math.max(mins, 1), "minute"), overdue: false };
    const hours = Math.floor(mins / 60);
    if (hours < 24) return { text: plural(hours, "hour"), overdue: false };
    return { text: fromDays(Math.floor(hours / 24)), overdue: false };
  }

  // overdue: whole days since the due date
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(y, m - 1, d);
  const days = Math.max(1, Math.round((today - due) / 86400000));
  return { text: `-${fromDays(days)}`, overdue: true };
}