import { it, expect } from "vitest";
import { STORAGE_KEY } from "../lib/storage";
it("exact key", () => expect(STORAGE_KEY).toBe("routine-studio:v1:state"));
