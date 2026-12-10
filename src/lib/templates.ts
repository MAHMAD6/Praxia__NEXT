import type { ProjectType } from "@/db/schema";

/**
 * Standard plans for the two project types (SRS 5.2). Each task starts `offset` days after the
 * project start and lasts `days`. Milestones take no time and carry no progress weight. These are
 * starting points: every generated task's dates, owner and weight can be changed per project.
 */
export interface TemplateTask {
  phase: string;
  name: string;
  offset: number;
  days: number;
  milestone?: boolean;
  weight?: number;
}

export const PHASES = [
  "Engineering",
  "Preparation",
  "Main equipment readiness",
  "Construction",
  "Testing and connection",
  "Handover and close-out",
] as const;

const rooftop: TemplateTask[] = [
  { phase: "Engineering", name: "Project Initiated", offset: 0, days: 0, milestone: true },
  { phase: "Engineering", name: "Site survey and roof assessment", offset: 0, days: 5, weight: 2 },
  { phase: "Engineering", name: "Structural check of roof", offset: 3, days: 5, weight: 2 },
  { phase: "Engineering", name: "Engineering design (layout, SLD)", offset: 6, days: 8, weight: 3 },
  { phase: "Engineering", name: "Internal design review", offset: 14, days: 3, weight: 1 },
  { phase: "Engineering", name: "Engineering Approved", offset: 17, days: 0, milestone: true },
  { phase: "Preparation", name: "Execution planning", offset: 17, days: 4, weight: 1 },
  {
    phase: "Preparation",
    name: "Team and subcontractor readiness",
    offset: 19,
    days: 4,
    weight: 1,
  },
  { phase: "Preparation", name: "Roof access and safety setup", offset: 21, days: 3, weight: 1 },
  { phase: "Preparation", name: "Ready for Construction", offset: 24, days: 0, milestone: true },
  {
    phase: "Main equipment readiness",
    name: "PV modules delivered",
    offset: 10,
    days: 14,
    weight: 2,
  },
  {
    phase: "Main equipment readiness",
    name: "Inverters delivered",
    offset: 10,
    days: 14,
    weight: 2,
  },
  {
    phase: "Main equipment readiness",
    name: "Mounting structure delivered",
    offset: 10,
    days: 12,
    weight: 1,
  },
  {
    phase: "Main equipment readiness",
    name: "Main Equipment Available",
    offset: 24,
    days: 0,
    milestone: true,
  },
  { phase: "Construction", name: "Construction Started", offset: 25, days: 0, milestone: true },
  {
    phase: "Construction",
    name: "Mounting structure installation",
    offset: 25,
    days: 6,
    weight: 4,
  },
  { phase: "Construction", name: "Structures Completed", offset: 31, days: 0, milestone: true },
  { phase: "Construction", name: "Module installation", offset: 30, days: 7, weight: 5 },
  { phase: "Construction", name: "Modules Installed", offset: 37, days: 0, milestone: true },
  { phase: "Construction", name: "Inverter installation", offset: 35, days: 3, weight: 2 },
  {
    phase: "Construction",
    name: "DC/AC cabling and electrical equipment",
    offset: 36,
    days: 6,
    weight: 4,
  },
  {
    phase: "Construction",
    name: "Electrical Installation Completed",
    offset: 42,
    days: 0,
    milestone: true,
  },
  {
    phase: "Testing and connection",
    name: "Electrical tests and inspections",
    offset: 42,
    days: 3,
    weight: 2,
  },
  {
    phase: "Testing and connection",
    name: "Punch-list corrections",
    offset: 45,
    days: 3,
    weight: 1,
  },
  {
    phase: "Testing and connection",
    name: "Testing Completed",
    offset: 48,
    days: 0,
    milestone: true,
  },
  {
    phase: "Testing and connection",
    name: "Grid connection coordination",
    offset: 42,
    days: 8,
    weight: 1,
  },
  {
    phase: "Testing and connection",
    name: "Commissioning and energization",
    offset: 50,
    days: 2,
    weight: 2,
  },
  {
    phase: "Testing and connection",
    name: "Commissioned / In Service",
    offset: 52,
    days: 0,
    milestone: true,
  },
  {
    phase: "Handover and close-out",
    name: "As-built documentation",
    offset: 52,
    days: 4,
    weight: 1,
  },
  {
    phase: "Handover and close-out",
    name: "Handover package and acceptance",
    offset: 55,
    days: 3,
    weight: 1,
  },
  {
    phase: "Handover and close-out",
    name: "Handover Completed",
    offset: 58,
    days: 0,
    milestone: true,
  },
];

const groundMounted: TemplateTask[] = [
  { phase: "Engineering", name: "Project Initiated", offset: 0, days: 0, milestone: true },
  {
    phase: "Engineering",
    name: "Site survey and topographic study",
    offset: 0,
    days: 10,
    weight: 2,
  },
  { phase: "Engineering", name: "Geotechnical investigation", offset: 5, days: 12, weight: 2 },
  {
    phase: "Engineering",
    name: "Engineering design (layout, SLD, civil)",
    offset: 15,
    days: 15,
    weight: 3,
  },
  { phase: "Engineering", name: "Internal design review", offset: 30, days: 5, weight: 1 },
  { phase: "Engineering", name: "Engineering Approved", offset: 35, days: 0, milestone: true },
  { phase: "Preparation", name: "Execution planning", offset: 35, days: 7, weight: 1 },
  {
    phase: "Preparation",
    name: "Site preparation and access roads",
    offset: 38,
    days: 14,
    weight: 3,
  },
  { phase: "Preparation", name: "Fencing and site facilities", offset: 42, days: 10, weight: 1 },
  { phase: "Preparation", name: "Ready for Construction", offset: 52, days: 0, milestone: true },
  {
    phase: "Main equipment readiness",
    name: "PV modules delivered",
    offset: 25,
    days: 35,
    weight: 2,
  },
  {
    phase: "Main equipment readiness",
    name: "Inverters / transformer delivered",
    offset: 25,
    days: 40,
    weight: 2,
  },
  {
    phase: "Main equipment readiness",
    name: "Mounting structure and piles delivered",
    offset: 25,
    days: 30,
    weight: 2,
  },
  {
    phase: "Main equipment readiness",
    name: "Main Equipment Available",
    offset: 65,
    days: 0,
    milestone: true,
  },
  { phase: "Construction", name: "Construction Started", offset: 53, days: 0, milestone: true },
  { phase: "Construction", name: "Pile driving", offset: 53, days: 20, weight: 4 },
  { phase: "Construction", name: "Structure installation", offset: 60, days: 25, weight: 4 },
  { phase: "Construction", name: "Structures Completed", offset: 85, days: 0, milestone: true },
  { phase: "Construction", name: "Module installation", offset: 70, days: 30, weight: 5 },
  { phase: "Construction", name: "Modules Installed", offset: 100, days: 0, milestone: true },
  { phase: "Construction", name: "Trenching and DC/AC cabling", offset: 75, days: 30, weight: 4 },
  {
    phase: "Construction",
    name: "Inverter and transformer installation",
    offset: 90,
    days: 10,
    weight: 3,
  },
  { phase: "Construction", name: "Substation / MV works", offset: 85, days: 25, weight: 3 },
  {
    phase: "Construction",
    name: "Electrical Installation Completed",
    offset: 110,
    days: 0,
    milestone: true,
  },
  {
    phase: "Testing and connection",
    name: "Electrical tests and inspections",
    offset: 110,
    days: 10,
    weight: 2,
  },
  {
    phase: "Testing and connection",
    name: "Punch-list corrections",
    offset: 118,
    days: 7,
    weight: 1,
  },
  {
    phase: "Testing and connection",
    name: "Testing Completed",
    offset: 125,
    days: 0,
    milestone: true,
  },
  {
    phase: "Testing and connection",
    name: "Grid connection coordination",
    offset: 100,
    days: 25,
    weight: 1,
  },
  {
    phase: "Testing and connection",
    name: "Commissioning and energization",
    offset: 125,
    days: 5,
    weight: 2,
  },
  {
    phase: "Testing and connection",
    name: "Commissioned / In Service",
    offset: 130,
    days: 0,
    milestone: true,
  },
  {
    phase: "Handover and close-out",
    name: "As-built documentation",
    offset: 130,
    days: 10,
    weight: 1,
  },
  {
    phase: "Handover and close-out",
    name: "Handover package and acceptance",
    offset: 138,
    days: 7,
    weight: 1,
  },
  {
    phase: "Handover and close-out",
    name: "Handover Completed",
    offset: 145,
    days: 0,
    milestone: true,
  },
];

export const TEMPLATES: Record<ProjectType, { label: string; tasks: TemplateTask[] }> = {
  rooftop: { label: "Rooftop Solar", tasks: rooftop },
  ground_mounted: { label: "Ground-Mounted Solar", tasks: groundMounted },
};

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
