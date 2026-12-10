const projectEntries = [
  {
    id: "lightning",
    name: "Lightning",
    path: "/projects/lightning",
    category: "DOWNLOAD MANAGEMENT",
    status: "New",
    image: "/Ligthening.webp",
    alt: "Lightning product image",
    description:
      "A multi-device download manager for coordinating downloads from a PC across connected devices, including Android phones.",
    createdAt: "2026-12-09",
    detailSections: [
      {
        eyebrow: "THE CHALLENGE",
        text: "Managing downloads across a PC and multiple devices can leave the workflow scattered. Lightning lets users coordinate downloads across connected devices from a PC, including Android phones.",
      },
      {
        eyebrow: "HOW IT WORKS",
        text: "Use a PC to coordinate and manage downloads across multiple connected devices, including Android phones.",
      },
      {
        eyebrow: "KEY CAPABILITIES",
        items: [
          "Coordinate downloads across multiple connected devices",
          "Manage device downloads through a PC",
          "Include Android phones in a connected-device workflow",
        ],
      },
      {
        eyebrow: "WHY LIGHTNING",
        text: "Bring multi-device download management together in one PC-led workflow instead of managing each connected device separately.",
      },
    ],
    repositoryUrl:
      "https://github.com/Najm-ul-haq/lightning/releases/tag/v1.0.0-rc.15?utm_source=chatgpt.com",
  },
  {
    id: "next-station",
    name: "Next Station",
    path: "/projects/next-station",
    category: "AI · EDUCATION",
    status: "Live",
    image: "/Next-station.webp",
    alt: "Monochrome illustrative image for Next Station",
    description:
      "An AI-powered university guidance platform helping students in Pakistan find a direction that fits.",
    detailSections: [
      {
        eyebrow: "THE CHALLENGE",
        text: "Choosing a university means weighing goals, budget, location, and personal preferences. Next Station brings those considerations into one guided discovery experience.",
      },
      {
        eyebrow: "WHAT IT BRINGS TOGETHER",
        items: [
          "Discover universities around Pakistan",
          "Explore options by goals and budget",
          "Consider location and personal preferences",
        ],
      },
      {
        eyebrow: "CURRENT STATUS",
        text: "Live",
        link: "https://next-station-six.vercel.app/",
      },
    ],
  },
  {
    id: "zaroorat",
    name: "Zaroorat",
    path: "/projects/zaroorat",
    category: "LOCAL SERVICES · MARKETPLACE",
    status: "In Development",
    image: "/Zaroorat.webp",
    alt: "Monochrome illustrative image for Zaroorat",
    description:
      "A local services marketplace connecting people with trusted providers for everyday needs.",
    tagline: "Har Zaroorat, Ek Trusted Saathi.",
    detailSections: [
      {
        eyebrow: "THE CHALLENGE",
        text: "Finding the right local help for everyday tasks can be difficult. Zaroorat is being built to bring people and service providers closer together.",
      },
      {
        eyebrow: "WHAT IT BRINGS TOGETHER",
        items: [
          "Connect people with local service providers",
          "Support everyday household needs",
          "Bring trusted help closer to home",
        ],
      },
      {
        eyebrow: "CURRENT STATUS",
        text: "In Development",
      },
    ],
  },
];

export function sortProjectsByCreatedAt(projectList) {
  const timestamp = (project) => {
    const value = Date.parse(project.createdAt ?? "");
    return Number.isNaN(value) ? 0 : value;
  };

  return [...projectList].sort((a, b) => timestamp(b) - timestamp(a));
}

export const projects = sortProjectsByCreatedAt(projectEntries);

export function getProjectFromPath(pathname) {
  return projects.find((project) => project.path === pathname) ?? null;
}
