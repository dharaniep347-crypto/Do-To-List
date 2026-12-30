import { describe, expect, it } from "vitest";

import {
  addTask,
  clearCompletedTasks,
  countTasks,
  filterTasks,
  readTasks,
  removeTask,
  toggleTask,
  type Task,
} from "./tasks";

const sampleTasks: Task[] = [
  { id: "one", text: "Plan the week", done: false },
  { id: "two", text: "Send the update", done: true },
];

describe("TaskFlow task helpers", () => {
  it("trims task names and ignores empty submissions", () => {
    expect(addTask(sampleTasks, "  Review notes  ", "three")).toEqual([
      ...sampleTasks,
      { id: "three", text: "Review notes", done: false },
    ]);
    expect(addTask(sampleTasks, "   ", "three")).toBe(sampleTasks);
  });

  it("toggles tasks so completed work can be undone", () => {
    expect(toggleTask(sampleTasks, "one")[0]?.done).toBe(true);
    expect(toggleTask(sampleTasks, "two")[1]?.done).toBe(false);
  });

  it("deletes one task and clears only completed tasks", () => {
    expect(removeTask(sampleTasks, "one")).toEqual([sampleTasks[1]]);
    expect(clearCompletedTasks(sampleTasks)).toEqual([sampleTasks[0]]);
  });

  it("filters tasks and reports total, completed, and pending counts", () => {
    expect(filterTasks(sampleTasks, "active")).toEqual([sampleTasks[0]]);
    expect(filterTasks(sampleTasks, "completed")).toEqual([sampleTasks[1]]);
    expect(countTasks(sampleTasks)).toEqual({ total: 2, completed: 1, pending: 1 });
  });

  it("loads valid saved tasks and safely ignores malformed storage", () => {
    expect(readTasks(JSON.stringify(sampleTasks))).toEqual(sampleTasks);
    expect(readTasks("not-json")).toEqual([]);
    expect(readTasks(JSON.stringify([{ id: "bad", text: 10, done: false }]))).toEqual([]);
  });
});