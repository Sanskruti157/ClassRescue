import { ALL_SLOTS, FREE_FACULTY, FREE_ROOMS } from '../data/timetable.js';
import { checkClashes } from './clashChecker.js';

/**
 * Deep-clone a timetable array safely.
 */
function cloneTimetable(timetable) {
  return timetable.map(e => ({ ...e }));
}

/**
 * Returns whether a faculty is available in a given slot given:
 *   - cumulative unavailable faculty map  { faculty: Set<slot> }
 *   - the current proposed timetable (to check if already teaching)
 */
function isFacultyFreeInSlot(faculty, slot, unavailableFaculty, timetable) {
  // Check if declared unavailable
  if (unavailableFaculty[faculty]?.has(slot)) return false;
  // Check if already assigned to a class in this slot
  return !timetable.some(e => e.faculty === faculty && e.time === slot);
}

/**
 * Returns whether a room is available in a given slot given:
 *   - cumulative unavailable rooms map  { room: Set<slot> }
 *   - the current proposed timetable
 *   - required isLab flag
 */
function isRoomFreeInSlot(room, slot, isLab, unavailableRooms, timetable) {
  if (unavailableRooms[room]?.has(slot)) return false;
  if (timetable.some(e => e.room === room && e.time === slot)) return false;
  // The FREE_ROOMS registry tells us the lab type of that room
  const reg = FREE_ROOMS[room];
  if (!reg) return false;
  if (reg.isLab !== isLab) return false;
  return reg.slots.includes(slot);
}

/**
 * Find a free replacement faculty for a given slot.
 * Returns faculty name or null.
 */
function findFreeFaculty(slot, unavailableFaculty, timetable) {
  for (const [faculty, freeSlots] of Object.entries(FREE_FACULTY)) {
    if (!freeSlots.includes(slot)) continue;
    if (isFacultyFreeInSlot(faculty, slot, unavailableFaculty, timetable)) {
      return faculty;
    }
  }
  return null;
}

/**
 * Find a free replacement room for a given slot and lab type.
 * Returns room name or null.
 */
function findFreeRoom(slot, isLab, unavailableRooms, timetable) {
  for (const [room, info] of Object.entries(FREE_ROOMS)) {
  if (info.isLab !== isLab) continue;
    if (isRoomFreeInSlot(room, slot, isLab, unavailableRooms, timetable)) {
      return room;
    }
  }
  return null;
}

/**
 * Try to fix a single timetable entry in its CURRENT slot first,
 * then fall back to rescheduling to another slot.
 *
 * Returns:
 *   { fixed: true, updatedEntry, reason, movedToSlot? }
 *   { fixed: false, reason }
 */
function fixEntry(entry, disruptionType, unavailableFaculty, unavailableRooms, workingTimetable) {
  const slot = entry.time;

  if (disruptionType === 'faculty_unavailable') {
    // ── Step 1: Try a replacement faculty in the same slot ──────────────────
    const newFaculty = findFreeFaculty(slot, unavailableFaculty, workingTimetable);
    if (newFaculty) {
      // Keep existing room if still available, else find one
      const roomOk =
        !unavailableRooms[entry.room]?.has(slot) &&
        !workingTimetable.some(e => e !== entry && e.room === entry.room && e.time === slot);

      let newRoom = entry.room;
      if (!roomOk) {
        newRoom = findFreeRoom(slot, entry.isLab, unavailableRooms, workingTimetable);
        if (!newRoom) {
          // Can't fix here — fall through to rescheduling
        } else {
          return {
            fixed: true,
            updatedEntry: { ...entry, faculty: newFaculty, room: newRoom },
            reason: `${newFaculty} is free during ${slot} and room ${newRoom} is available (no clashes).`,
          };
        }
      } else {
        return {
          fixed: true,
          updatedEntry: { ...entry, faculty: newFaculty },
          reason: `${newFaculty} is free during ${slot} with no clashes.`,
        };
      }
    }

    // ── Step 2: Try moving to another slot ──────────────────────────────────
    for (const altSlot of ALL_SLOTS) {
      if (altSlot === slot) continue;
      // The class must be free in altSlot
      if (workingTimetable.some(e => e.class === entry.class && e.time === altSlot)) continue;
      const altFaculty = findFreeFaculty(altSlot, unavailableFaculty, workingTimetable);
      if (!altFaculty) continue;
      const altRoom = findFreeRoom(altSlot, entry.isLab, unavailableRooms, workingTimetable);
      if (!altRoom) continue;
      return {
        fixed: true,
        updatedEntry: { ...entry, time: altSlot, faculty: altFaculty, room: altRoom },
        movedToSlot: altSlot,
        reason: `Moved to ${altSlot}. ${altFaculty} is free and room ${altRoom} is available (no clashes).`,
      };
    }

    return { fixed: false, reason: `No available faculty or alternate slot found for ${entry.class} – ${entry.subject} at ${slot}.` };
  }

  if (disruptionType === 'room_unavailable') {
    // ── Step 1: Try a replacement room in the same slot ─────────────────────
    const newRoom = findFreeRoom(slot, entry.isLab, unavailableRooms, workingTimetable);
    if (newRoom) {
      return {
        fixed: true,
        updatedEntry: { ...entry, room: newRoom },
        reason: `Room ${newRoom} is free during ${slot} and matches lab type (isLab=${entry.isLab}). No clashes.`,
      };
    }

    // ── Step 2: Try moving to another slot ──────────────────────────────────
    for (const altSlot of ALL_SLOTS) {
      if (altSlot === slot) continue;
      if (workingTimetable.some(e => e.class === entry.class && e.time === altSlot)) continue;
      // Faculty must still be available
      if (!isFacultyFreeInSlot(entry.faculty, altSlot, unavailableFaculty, workingTimetable)) continue;
      const altRoom = findFreeRoom(altSlot, entry.isLab, unavailableRooms, workingTimetable);
      if (!altRoom) continue;
      return {
        fixed: true,
        updatedEntry: { ...entry, time: altSlot, room: altRoom },
        movedToSlot: altSlot,
        reason: `Moved to ${altSlot}. Room ${altRoom} is free and ${entry.faculty} is available (no clashes).`,
      };
    }

    return { fixed: false, reason: `No available ${entry.isLab ? 'lab' : 'classroom'} or alternate slot found for ${entry.class} – ${entry.subject} at ${slot}.` };
  }

  return { fixed: false, reason: 'Unknown disruption type.' };
}

/**
 * Main solver entry point.
 *
 * @param {object[]} currentTimetable   - Current (possibly already modified) timetable
 * @param {object}   disruption         - Parsed disruption from Gemini
 *   { disruptionType, target, affectedSlots }
 * @param {object}   cumulativeState    - { unavailableFaculty, unavailableRooms }
 *   Both are plain objects: { name: Set<slot> }
 *
 * @returns {object}
 *   {
 *     success: boolean,
 *     newTimetable: object[],
 *     fixes: Array<{ entryId, oldEntry, newEntry, reason }>,
 *     failures: Array<{ entryId, entry, reason }>,
 *     clashes: string[],
 *   }
 */
export function solve(currentTimetable, disruption, cumulativeState) {
  const { disruptionType, target, affectedSlots } = disruption;
  const { unavailableFaculty, unavailableRooms } = cumulativeState;

  // Build working copy
  let working = cloneTimetable(currentTimetable);

  // Determine which entries are affected
  let affectedEntries;
  if (disruptionType === 'faculty_unavailable') {
    affectedEntries = working.filter(
      e => e.faculty === target && affectedSlots.includes(e.time)
    );
  } else if (disruptionType === 'room_unavailable') {
    affectedEntries = working.filter(
      e => e.room === target && affectedSlots.includes(e.time)
    );
  } else {
    return { success: false, newTimetable: currentTimetable, fixes: [], failures: [], clashes: [] };
  }

  if (affectedEntries.length === 0) {
    return {
      success: true,
      newTimetable: working,
      fixes: [],
      failures: [],
      clashes: [],
      message: `No classes are affected by this disruption in the given slots.`,
    };
  }

  const fixes    = [];
  const failures = [];

  for (const entry of affectedEntries) {
    // Remove entry from working so solver doesn't see it as a constraint on itself
    working = working.filter(e => e.id !== entry.id);

    const result = fixEntry(entry, disruptionType, unavailableFaculty, unavailableRooms, working);

    if (result.fixed) {
      working.push(result.updatedEntry);
      fixes.push({
        entryId:  entry.id,
        oldEntry: { ...entry },
        newEntry: { ...result.updatedEntry },
        reason:   result.reason,
        moved:    !!result.movedToSlot,
      });
    } else {
      // Put original back unmodified
      working.push({ ...entry });
      failures.push({ entryId: entry.id, entry: { ...entry }, reason: result.reason });
    }
  }

  // Final clash verification
  const clashes = checkClashes(working);

  if (clashes.length > 0) {
    // Do NOT commit — return original
    return {
      success: false,
      newTimetable: currentTimetable,
      fixes: [],
      failures: [{ reason: 'Clash detected after attempted fix. Changes rolled back.' }],
      clashes,
    };
  }

  return {
    success:      failures.length === 0,
    newTimetable: working,
    fixes,
    failures,
    clashes,
  };
}
