export interface Company {
  id: string;
  name: string;
  logo: string;
  industry: string;
  location: string;
  openJobs: number;
  description: string;
}

export const COMPANIES: Company[] = [
  {
    id: "tcs",
    name: "TCS",
    logo: "https://logo.clearbit.com/tcs.com",
    industry: "IT Services",
    location: "Mumbai",
    openJobs: 120,
    description: "A purpose-led organization that is building a meaningful future through innovation, technology, and collective knowledge."
  },
  {
    id: "infosys",
    name: "Infosys",
    logo: "https://logo.clearbit.com/infosys.com",
    industry: "IT Services",
    location: "Bengaluru",
    openJobs: 85,
    description: "A global leader in next-generation digital services and consulting."
  },
  {
    id: "wipro",
    name: "Wipro",
    logo: "https://logo.clearbit.com/wipro.com",
    industry: "IT Services",
    location: "Bengaluru",
    openJobs: 64,
    description: "A leading global information technology, consulting and business process services company."
  },
  {
    id: "zoho",
    name: "Zoho",
    logo: "https://logo.clearbit.com/zoho.com",
    industry: "SaaS",
    location: "Chennai",
    openJobs: 42,
    description: "The operating system for business. A single online platform capable of running an entire business."
  },
  {
    id: "razorpay",
    name: "Razorpay",
    logo: "https://logo.clearbit.com/razorpay.com",
    industry: "Fintech",
    location: "Bengaluru",
    openJobs: 30,
    description: "The best payment solution for your business. Accepting payments, managing marketplace, and automating payouts."
  },
  {
    id: "swiggy",
    name: "Swiggy",
    logo: "https://logo.clearbit.com/swiggy.com",
    industry: "Foodtech",
    location: "Bengaluru",
    openJobs: 25,
    description: "India's largest convenience platform with a fleet of delivery partners."
  },
  {
    id: "zomato",
    name: "Zomato",
    logo: "https://logo.clearbit.com/zomato.com",
    industry: "Foodtech",
    location: "Gurugram",
    openJobs: 28,
    description: "Better food for more people. A restaurant search and discovery service."
  },
  {
    id: "phonepe",
    name: "PhonePe",
    logo: "https://logo.clearbit.com/phonepe.com",
    industry: "Fintech",
    location: "Bengaluru",
    openJobs: 35,
    description: "India's leading digital payments app for all your financial needs."
  },
  {
    id: "cred",
    name: "CRED",
    logo: "https://logo.clearbit.com/cred.club",
    industry: "Fintech",
    location: "Bengaluru",
    openJobs: 15,
    description: "A members-only platform that rewards you for your creditworthiness."
  },
  {
    id: "flipkart",
    name: "Flipkart",
    logo: "https://logo.clearbit.com/flipkart.com",
    industry: "E-commerce",
    location: "Bengaluru",
    openJobs: 56,
    description: "India's largest online marketplace with thousands of products across categories."
  }
];
