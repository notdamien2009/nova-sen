import type { Routine } from "./types";
// Standalone Studio does not guess which scheduled occurrence or learner should receive a record.
// Scheduled routines run from My Day with their own explicit occurrence IDs.
export function recordNovaRoutineStep(_routine: Routine, _index: number, _routineId: string) { }
