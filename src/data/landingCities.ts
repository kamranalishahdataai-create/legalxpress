import toronto from "@/assets/landing-toronto.jpg";
import newyork from "@/assets/landing-newyork.jpg";
import dubai from "@/assets/landing-dubai.jpg";

export type LandingCityStatus = "available" | "coming-soon";

export type LandingCity = {
  id: string;
  name: string;
  region: string;
  status: LandingCityStatus;
  image: string;
  alt: string;
  objectPosition: string;
  /** One-line statement shown under the city pills. */
  disclosure: string;
  /** Shown in the hero card when the view is not open yet. */
  notice?: string;
};

// City views for the landing hero. Toronto is the only view open today; the
// others are coming soon and will be served by lawyers admitted in that area,
// never by our Ontario roster lawyers.
export const landingCities: LandingCity[] = [
  {
    id: "toronto",
    name: "Toronto",
    region: "Ontario, Canada",
    status: "available",
    image: toronto,
    alt: "Toronto skyline and CN Tower overlooking Lake Ontario",
    objectPosition: "object-[65%_center]",
    disclosure: "LegalXpress is a membership company. Legal services are provided by licensed Ontario lawyers on our roster.",
  },
  {
    id: "new-york",
    name: "New York City",
    region: "New York, United States",
    status: "coming-soon",
    image: newyork,
    alt: "New York City skyline at golden hour with the Empire State Building",
    objectPosition: "object-center",
    disclosure: "Coming soon — services will be provided by lawyers admitted in New York.",
    notice:
      "Services will be provided by lawyers admitted in New York. We’re assembling that team now — tell us what you need and we’ll be in touch as soon as it opens.",
  },
  {
    id: "dubai",
    name: "Dubai",
    region: "United Arab Emirates",
    status: "coming-soon",
    image: dubai,
    alt: "Dubai skyline at golden hour with the Burj Khalifa",
    objectPosition: "object-center",
    disclosure: "Coming soon — services will be provided by lawyers admitted in the United Arab Emirates.",
    notice:
      "Services will be provided by lawyers admitted in the United Arab Emirates. We’re assembling that team now — tell us what you need and we’ll be in touch as soon as it opens.",
  },
];

export const DEFAULT_LANDING_CITY_ID = "toronto";

export function findLandingCity(cityId: string): LandingCity {
  return landingCities.find(city => city.id === cityId) ?? landingCities[0];
}
