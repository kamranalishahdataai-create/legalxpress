import { describe, it, expect } from "vitest";
import {
  landingCities,
  DEFAULT_LANDING_CITY_ID,
  findLandingCity,
} from "../data/landingCities";

// The landing hero shows several city skylines. Toronto is the only view open
// today. New York City and Dubai are coming soon and must say the work will be
// done by lawyers admitted in that area, not by our Ontario practice.
describe("landing city views", () => {
  it("offers Toronto, New York City and Dubai", () => {
    expect(landingCities.map(city => city.name)).toEqual([
      "Toronto",
      "New York City",
      "Dubai",
    ]);
  });

  it("opens on the Toronto view", () => {
    expect(DEFAULT_LANDING_CITY_ID).toBe("toronto");
    expect(findLandingCity(DEFAULT_LANDING_CITY_ID).name).toBe("Toronto");
  });

  it("keeps Toronto as the only view open today", () => {
    expect(
      landingCities.filter(city => city.status === "available").map(city => city.id)
    ).toEqual(["toronto"]);
  });

  it("marks New York City and Dubai as coming soon", () => {
    expect(findLandingCity("new-york").status).toBe("coming-soon");
    expect(findLandingCity("dubai").status).toBe("coming-soon");
  });

  it("says coming-soon services will be provided by lawyers admitted in that area", () => {
    landingCities
      .filter(city => city.status === "coming-soon")
      .forEach(city => {
        expect(city.notice).toContain("lawyers admitted in");
        expect(city.disclosure).toContain("lawyers admitted in");
      });
  });

  it("states Toronto work is provided in-house by the Ontario practice", () => {
    const toronto = findLandingCity("toronto");
    expect(toronto.notice).toBeUndefined();
    expect(toronto.disclosure).toContain("membership company");
    expect(toronto.disclosure).toContain("Ontario");
  });

  it("gives every city its own skyline photograph", () => {
    const images = landingCities.map(city => city.image);
    expect(new Set(images).size).toBe(landingCities.length);
    images.forEach(image => expect(image).toMatch(/\.jpg$/));
  });

  it("falls back to Toronto for an unknown city", () => {
    expect(findLandingCity("atlantis").id).toBe("toronto");
  });
});
