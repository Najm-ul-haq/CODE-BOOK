import { describe, it, expect } from "vitest";
import { projects, sortProjectsByCreatedAt } from "../data/projects.js";

describe("Projects Data Integrity", () => {
  it("should have at least 2 showcase projects", () => {
    expect(projects.length).toBeGreaterThanOrEqual(2);
  });

  it("should have valid ids and names for each project", () => {
    projects.forEach((project) => {
      expect(project.id).toBeDefined();
      expect(project.name).toBeDefined();
      expect(project.path).toBeDefined();
      expect(project.status).toBeDefined();
    });
  });

  it("should list products newest first and preserve existing entries", () => {
    const ids = projects.map((p) => p.id);
    expect(ids).toEqual(["lightning", "next-station", "zaroorat"]);
    expect(ids).toContain("next-station");
    expect(ids).toContain("zaroorat");
  });

  it("sorts newly added products ahead of older products by creation date", () => {
    const sorted = sortProjectsByCreatedAt([
      { id: "older", createdAt: "2025-01-01" },
      { id: "newer", createdAt: "2026-01-01" },
    ]);

    expect(sorted.map((project) => project.id)).toEqual(["newer", "older"]);
  });
});
