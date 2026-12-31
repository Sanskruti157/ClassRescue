/**
 * Initial timetable data — the ground truth loaded on first render.
 * Each entry has a stable `id` used to track modifications.
 */
export const INITIAL_TIMETABLE = [
  { id: 1, time: "10-11", class: "SY-A", subject: "DSA",       faculty: "Patil",    room: "301",   isLab: false },
  { id: 2, time: "11-12", class: "SY-A", subject: "DBMS Lab",  faculty: "Kulkarni", room: "Lab 2", isLab: true  },
  { id: 3, time: "11-12", class: "SY-B", subject: "DSA",       faculty: "Patil",    room: "302",   isLab: false },
  { id: 4, time: "12-1",  class: "SY-B", subject: "Maths",     faculty: "Joshi",    room: "302",   isLab: false },
];

export const ALL_SLOTS = ["10-11", "11-12", "12-1"];

/**
 * Free faculty per slot.
 * Key  = faculty name
 * Value = array of slots they are free in
 */
export const FREE_FACULTY = {
  Joshi:    ["10-11", "11-12"],
  Deshmukh: ["11-12", "12-1"],
  Kulkarni: ["12-1"],           // Kulkarni is free in 12-1 (they teach only in 11-12)
};

/**
 * Free rooms per slot.
 * Key  = room name
 * Value = { slots: string[], isLab: boolean }
 */
export const FREE_ROOMS = {
  "303":   { slots: ["10-11", "11-12", "12-1"], isLab: false },
  "Lab 1": { slots: ["12-1"],                   isLab: true  },
};
