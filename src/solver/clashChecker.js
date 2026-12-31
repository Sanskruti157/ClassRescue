/**
 * Clash Checker
 * Validates a full timetable array for three types of clashes:
 *   1. Same faculty in two slots at the same time
 *   2. Same class in two slots at the same time
 *   3. Same room in two slots at the same time
 *
 * Returns an array of clash description strings.
 * An empty array means zero clashes → safe to commit.
 */
export function checkClashes(timetable) {
  const clashes = [];

  const facultyMap = {}; // "faculty::slot" → entry
  const classMap   = {}; // "class::slot"   → entry
  const roomMap    = {}; // "room::slot"     → entry

  for (const entry of timetable) {
    const fKey = `${entry.faculty}::${entry.time}`;
    const cKey = `${entry.class}::${entry.time}`;
    const rKey = `${entry.room}::${entry.time}`;

    if (facultyMap[fKey]) {
      clashes.push(
        `Faculty clash: ${entry.faculty} is teaching both ${facultyMap[fKey].class} and ${entry.class} at ${entry.time}`
      );
    } else {
      facultyMap[fKey] = entry;
    }

    if (classMap[cKey]) {
      clashes.push(
        `Class clash: ${entry.class} has two lectures at ${entry.time} (${classMap[cKey].subject} & ${entry.subject})`
      );
    } else {
      classMap[cKey] = entry;
    }

    if (roomMap[rKey]) {
      clashes.push(
        `Room clash: ${entry.room} is booked for both ${roomMap[rKey].class} and ${entry.class} at ${entry.time}`
      );
    } else {
      roomMap[rKey] = entry;
    }
  }

  return clashes;
}
