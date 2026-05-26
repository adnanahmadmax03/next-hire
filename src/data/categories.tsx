import { Code, Palette, MousePointer2, Brain, Megaphone, Users, Landmark, Terminal, ShieldAlert, BadgeCheck } from "lucide-react";
import * as React from "react";

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  openJobs: number;
  description: string;
  slug: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "1",
    name: "Software Development",
    icon: <Code size={24} />,
    openJobs: 245,
    description: "Build robust systems with cutting-edge tech stacks from React to Rust.",
    slug: "software-development"
  },
  {
    id: "2",
    name: "UI/UX Design",
    icon: <Palette size={24} />,
    openJobs: 120,
    description: "Craft beautiful, intuitive experiences for India's next billion users.",
    slug: "ui-ux-design"
  },
  {
    id: "3",
    name: "Data Science",
    icon: <MousePointer2 size={24} />,
    openJobs: 85,
    description: "Extract insights from complex data to drive strategic decisions.",
    slug: "data-science"
  },
  {
    id: "4",
    name: "Artificial Intelligence",
    icon: <Brain size={24} />,
    openJobs: 156,
    description: "Join the generative AI revolution and build the future of automation.",
    slug: "ai"
  },
  {
    id: "5",
    name: "Marketing",
    icon: <Megaphone size={24} />,
    openJobs: 64,
    description: "Scale brands through data-driven performance and creative storytelling.",
    slug: "marketing"
  },
  {
    id: "6",
    name: "Human Resources",
    icon: <Users size={24} />,
    openJobs: 42,
    description: "Shape company culture and attract top talent for high-growth startups.",
    slug: "hr"
  },
  {
    id: "7",
    name: "Finance",
    icon: <Landmark size={24} />,
    openJobs: 38,
    description: "Manage wealth and build fintech solutions that disrupt traditional banking.",
    slug: "finance"
  },
  {
    id: "8",
    name: "DevOps",
    icon: <Terminal size={24} />,
    openJobs: 92,
    description: "Bridge the gap between development and operations with scalable infrastructure.",
    slug: "devops"
  },
  {
    id: "9",
    name: "Cybersecurity",
    icon: <ShieldAlert size={24} />,
    openJobs: 54,
    description: "Protect digital assets and build impenetrable security frameworks.",
    slug: "cybersecurity"
  },
  {
    id: "10",
    name: "Product Management",
    icon: <BadgeCheck size={24} />,
    openJobs: 110,
    description: "Define the roadmap and lead cross-functional teams to build great products.",
    slug: "product-management"
  }
];
