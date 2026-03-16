import { TimeBlock, ActivityType, DAYS_EN } from './types';

/**
 * Formats a decimal hour to HH:MM format
 */
function decimalHourToHHMM(hour: number): string {
  const normalizedHour = hour >= 24 ? hour - 24 : hour;
  const h = Math.floor(normalizedHour);
  const m = Math.round((normalizedHour - h) * 60);
  return `${h.toString().padStart(2, '0')}${m.toString().padStart(2, '0')}00`;
}

/**
 * Gets the next occurrence date for a given day of the week
 */
function getNextDateForDay(dayIndex: number): Date {
  const today = new Date();
  const currentDay = today.getDay(); // 0=Sun, 1=Mon...
  // Convert our dayIndex (0=Mon) to JS day (1=Mon)
  const targetJsDay = dayIndex === 6 ? 0 : dayIndex + 1;
  let diff = targetJsDay - currentDay;
  if (diff <= 0) diff += 7;
  const nextDate = new Date(today);
  nextDate.setDate(today.getDate() + diff);
  return nextDate;
}

function formatDateICS(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Map day index (0=Mon...6=Sun) to RRULE BYDAY values
 */
const BYDAY_MAP = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

/**
 * Generates ICS format content for a set of time blocks
 */
export function generateICS(
  blocks: TimeBlock[],
  activityTypes: ActivityType[],
  calendarName: string = 'Master Planner'
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Master Planner//EN',
    `X-WR-CALNAME:${calendarName}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const block of blocks) {
    const actType = activityTypes.find((t) => t.id === block.typeId);
    const nextDate = getNextDateForDay(block.day);
    const dateStr = formatDateICS(nextDate);
    const startTime = decimalHourToHHMM(block.start);
    const endTime = decimalHourToHHMM(block.start + block.duration);

    // Handle events that cross midnight
    const startDate = dateStr;
    let endDate = dateStr;
    if (block.start + block.duration >= 24) {
      const nextDay = new Date(nextDate);
      nextDay.setDate(nextDay.getDate() + 1);
      endDate = formatDateICS(nextDay);
    }

    lines.push('BEGIN:VEVENT');
    lines.push(`DTSTART;TZID=America/Mexico_City:${startDate}T${startTime}`);
    lines.push(`DTEND;TZID=America/Mexico_City:${endDate}T${endTime}`);
    lines.push(`SUMMARY:${block.title}`);
    lines.push(`DESCRIPTION:${actType?.name || 'Actividad'} - Master Planner`);
    lines.push(`UID:${block.id}@masterplanner`);

    // Recurrence
    if (block.recurrence) {
      const days = block.recurrence.days.map((d) => BYDAY_MAP[d]).join(',');
      let rrule = `RRULE:FREQ=${block.recurrence.frequency};BYDAY=${days}`;
      if (block.recurrence.until) {
        rrule += `;UNTIL=${block.recurrence.until.replace(/-/g, '')}T235959Z`;
      }
      lines.push(rrule);
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Generates a Google Calendar event creation link
 */
export function generateGCalLink(block: TimeBlock, activityTypes: ActivityType[]): string {
  const actType = activityTypes.find((t) => t.id === block.typeId);
  const nextDate = getNextDateForDay(block.day);
  const dateStr = formatDateICS(nextDate);
  const startTime = decimalHourToHHMM(block.start);
  const endTime = decimalHourToHHMM(block.start + block.duration);

  let endDate = dateStr;
  if (block.start + block.duration >= 24) {
    const nextDay = new Date(nextDate);
    nextDay.setDate(nextDay.getDate() + 1);
    endDate = formatDateICS(nextDay);
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: block.title,
    details: `${actType?.name || 'Actividad'} - Master Planner`,
    dates: `${dateStr}T${startTime}/${endDate}T${endTime}`,
    ctz: 'America/Mexico_City',
  });

  // Add recurrence
  if (block.recurrence) {
    const days = block.recurrence.days.map((d) => BYDAY_MAP[d]).join(',');
    let recur = `RRULE:FREQ=${block.recurrence.frequency};BYDAY=${days}`;
    if (block.recurrence.until) {
      recur += `;UNTIL=${block.recurrence.until.replace(/-/g, '')}T235959Z`;
    }
    params.set('recur', recur);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Downloads a string content as a file
 */
export function downloadFile(content: string, filename: string, type: string = 'text/calendar') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Formats decimal hour to human readable time
 */
export function formatTime(hour: number): string {
  const normalizedHour = hour >= 24 ? hour - 24 : hour;
  const h = Math.floor(normalizedHour);
  const m = Math.round((normalizedHour - h) * 60);
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}:${m.toString().padStart(2, '0')} ${period}`;
}

/**
 * Format duration to human readable
 */
export function formatDuration(duration: number): string {
  const h = Math.floor(duration);
  const m = Math.round((duration - h) * 60);
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}
