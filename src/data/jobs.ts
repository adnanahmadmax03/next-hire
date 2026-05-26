import { Job, EmploymentType, ExperienceLevel } from "../types/job";

export const JOBS: Job[] = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "Zomato",
    logo: "https://logo.clearbit.com/zomato.com",
    location: "Gurugram",
    type: "Full-time",
    salary: "₹18 LPA - ₹30 LPA",
    experience: "Senior",
    category: "Software Development",
    description: "We are looking for a Senior Frontend Developer to lead our client-side efforts. You will be responsible for building high-quality, performant web applications using React and Next.js.",
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    postedAt: "2 days ago",
    isHot: true
  },
  {
    id: "2",
    title: "Product Designer",
    company: "Swiggy",
    logo: "https://logo.clearbit.com/swiggy.com",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹15 LPA - ₹25 LPA",
    experience: "Mid-level",
    category: "UI/UX Design",
    description: "Join the Swiggy design team to create intuitive experiences for millions of users across India. You will work on various consumer-facing products.",
    skills: ["Figma", "UI/UX", "Product Strategy", "Visual Design"],
    postedAt: "1 day ago",
    isHot: true
  },
  {
    id: "hot-ai-1",
    title: "Senior AI Research Engineer",
    company: "Ola Cabs",
    logo: "https://logo.clearbit.com/olacabs.com",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹28 LPA - ₹45 LPA",
    experience: "Lead",
    category: "Artificial Intelligence",
    description: "Join Ola's Autonomous Tech and Generative AI division as a Senior AI Research Engineer. Help build and fine-tune complex transformer models and vision architectures for transport tech.",
    skills: ["Python", "PyTorch", "LLMs", "Computer Vision", "Transformers"],
    postedAt: "1 day ago",
    isHot: true
  },
  {
    id: "hot-cred-1",
    title: "Senior Full Stack Engineer",
    company: "CRED",
    logo: "https://logo.clearbit.com/cred.club",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹24 LPA - ₹38 LPA",
    experience: "Senior",
    category: "Software Development",
    description: "Design and build financial application layers with focus on ultra-high performance and zero-latency secure card payment transaction gateways.",
    skills: ["Node.js", "React Native", "PostgreSQL", "Redis", "Kafka"],
    postedAt: "2 days ago",
    isHot: true
  },
  {
    id: "hot-zepto-1",
    title: "UX & Visual Designer",
    company: "Zepto",
    logo: "https://logo.clearbit.com/zepto.com",
    location: "Mumbai",
    type: "Full-time",
    salary: "₹16 LPA - ₹26 LPA",
    experience: "Mid-level",
    category: "UI/UX Design",
    description: "Work on rapid prototypes and core checkout and delivery tracking interfaces for Zepto's lightning-fast 10-minute grocery delivery apps.",
    skills: ["Figma", "Prototyping", "Design Systems", "User Research", "Interaction Design"],
    postedAt: "Today",
    isHot: true
  },
  {
    id: "hot-phonepe-1",
    title: "Staff DevOps & SRE",
    company: "PhonePe",
    logo: "https://logo.clearbit.com/phonepe.com",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹26 LPA - ₹40 LPA",
    experience: "Lead",
    category: "DevOps",
    description: "Lead infrastructure operations and zero-downtime scaling policies for PhonePe's transaction engines dealing with billions of UPI hits daily.",
    skills: ["Kubernetes", "AWS", "Terraform", "Prometheus", "Envoy"],
    postedAt: "3 days ago",
    isHot: true
  },
  {
    id: "hot-myntra-1",
    title: "Cybersecurity Architect",
    company: "Myntra",
    logo: "https://logo.clearbit.com/myntra.com",
    location: "Bengaluru",
    type: "Full-time",
    experience: "Senior",
    salary: "₹20 LPA - ₹34 LPA",
    category: "Cybersecurity",
    description: "Secure e-commerce checkouts and user data across millions of active fashion shoppers. Define standards for threat modeling, pentesting, and OAuth security.",
    skills: ["OWASP", "Penetration Testing", "OAuth 2.0", "Cloud Security", "SAML"],
    postedAt: "2 days ago",
    isHot: true
  },
  {
    id: "hot-groww-1",
    title: "Senior Product Manager",
    company: "Groww",
    logo: "https://logo.clearbit.com/groww.in",
    location: "Bengaluru",
    type: "Full-time",
    experience: "Senior",
    salary: "₹22 LPA - ₹36 LPA",
    category: "Product Management",
    description: "Own the end-to-end product roadmap for Mutual Funds and Investment workflows. Strategize retention loops, onboarding, and wealth analytics.",
    skills: ["Agile", "Product Roadmap", "SQL", "A/B Testing", "Mixpanel"],
    postedAt: "Today",
    isHot: true
  },
  {
    id: "hot-meesho-1",
    title: "Lead Data Scientist",
    company: "Meesho",
    logo: "https://logo.clearbit.com/meesho.com",
    location: "Bengaluru",
    type: "Full-time",
    experience: "Lead",
    salary: "₹26 LPA - ₹42 LPA",
    category: "Data Science",
    description: "Build massive recommendation kernels and search ranking algorithms to personalize the product feed for 100M+ monthly active bargain buyers.",
    skills: ["Python", "TensorFlow", "Scikit-Learn", "Spark", "Recommendation Systems"],
    postedAt: "1 day ago",
    isHot: true
  },
  {
    id: "hot-cred-2",
    title: "Growth Marketing Lead",
    company: "CRED",
    logo: "https://logo.clearbit.com/cred.club",
    location: "Bengaluru",
    type: "Full-time",
    experience: "Senior",
    salary: "₹15 LPA - ₹25 LPA",
    category: "Marketing",
    description: "Lead performance marketing and brand loops for CRED coins and rewards partnerships. Scale retention and organic customer acquisition channels.",
    skills: ["Performance Marketing", "SEO", "Google Analytics", "Brand Campaigns"],
    postedAt: "3 days ago",
    isHot: true
  },
  {
    id: "3",
    title: "Backend Engineer (Go)",
    company: "Razorpay",
    logo: "https://logo.clearbit.com/razorpay.com",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹20 LPA - ₹35 LPA",
    experience: "Senior",
    category: "Software Development",
    description: "Help build the foundations of India's payments infrastructure. We're looking for strong backend engineers with experience in Go and microservices.",
    skills: ["Go", "Microservices", "PostgreSQL", "Redis"],
    postedAt: "3 days ago"
  },
  {
    id: "4",
    title: "Data Analyst",
    company: "Paytm",
    logo: "https://logo.clearbit.com/paytm.com",
    location: "Noida",
    type: "Full-time",
    salary: "₹8 LPA - ₹15 LPA",
    experience: "Junior",
    category: "Data Science",
    description: "Analyze user behavior and transaction patterns to drive business decisions. Proficiency in SQL and Python is required.",
    skills: ["SQL", "Python", "Tableau", "Excel"],
    postedAt: "5 days ago"
  },
  {
    id: "5",
    title: "DevOps Engineer",
    company: "Flipkart",
    logo: "https://logo.clearbit.com/flipkart.com",
    location: "Bengaluru",
    type: "Remote",
    salary: "₹15 LPA - ₹28 LPA",
    experience: "Mid-level",
    category: "DevOps",
    description: "Manage large-scale infrastructure and CI/CD pipelines. Experience with Kubernetes and cloud providers is essential.",
    skills: ["Kubernetes", "AWS", "Terraform", "Docker"],
    postedAt: "6 days ago"
  },
  {
    id: "6",
    title: "Software Engineer",
    company: "TCS",
    logo: "https://logo.clearbit.com/tcs.com",
    location: "Mumbai",
    type: "Full-time",
    salary: "₹4 LPA - ₹8 LPA",
    experience: "Fresher",
    category: "Software Development",
    description: "Great opportunity for freshers to start their career in a global IT services firm. Involves working on enterprise projects for global clients.",
    skills: ["Java", "Spring Boot", "SQL"],
    postedAt: "1 week ago"
  },
  // Adding more mock data to reach ~50
  ...Array.from({ length: 45 }).map((_, i) => {
    const companies = ["Infosys", "Wipro", "HCL", "Zoho", "PhonePe", "Myntra", "CRED", "Meesho", "Freshworks"];
    const locations = ["Bengaluru", "Hyderabad", "Pune", "Gurugram", "Noida", "Mumbai", "Chennai", "Delhi", "Ahmedabad", "Kochi"];
    const types: EmploymentType[] = ["Full-time", "Remote", "Contract", "Internship"];
    const experiences: ExperienceLevel[] = ["Fresher", "Junior", "Mid-level", "Senior", "Lead"];
    
    // Pool of highly realistic job profiles linking title, category and specific skills
    const rolePool = [
      {
        title: "Frontend Developer",
        category: "Software Development",
        skills: ["React", "TypeScript", "Tailwind CSS", "Vite"]
      },
      {
        title: "Backend Developer",
        category: "Software Development",
        skills: ["Node.js", "Express", "PostgreSQL", "MongoDB"]
      },
      {
        title: "Full Stack Developer",
        category: "Software Development",
        skills: ["React", "Node.js", "TypeScript", "PostgreSQL"]
      },
      {
        title: "UI/UX Designer",
        category: "UI/UX Design",
        skills: ["Figma", "Sketch", "Prototyping", "Design Systems"]
      },
      {
        title: "Product Manager",
        category: "Product Management",
        skills: ["Product Roadmap", "Agile", "User Research", "Analytics"]
      },
      {
        title: "DevOps Engineer",
        category: "DevOps",
        skills: ["Docker", "Kubernetes", "AWS", "CI/CD"]
      },
      {
        title: "AI Engineer",
        category: "Artificial Intelligence",
        skills: ["Python", "PyTorch", "OpenAI API", "HuggingFace"]
      },
      {
        title: "Data Analyst",
        category: "Data Science",
        skills: ["SQL", "Python", "Tableau", "PowerBI"]
      },
      {
        title: "HR Manager",
        category: "Human Resources",
        skills: ["Talent Acquisition", "Employee Relations", "Onboarding"]
      },
      {
        title: "Marketing Executive",
        category: "Marketing",
        skills: ["SEO", "Google Analytics", "Content Strategy", "Email Marketing"]
      }
    ];

    const company = companies[Math.floor(Math.random() * companies.length)] || "Infosys";
    const profile = rolePool[Math.floor(Math.random() * rolePool.length)] || rolePool[0];
    const location = locations[Math.floor(Math.random() * locations.length)] || "Bengaluru";
    const type = types[Math.floor(Math.random() * types.length)] || "Full-time";
    const exp = experiences[Math.floor(Math.random() * experiences.length)] || "Junior";
    
    return {
      id: (i + 7).toString(),
      title: profile.title,
      company: company,
      logo: `https://logo.clearbit.com/${company.toLowerCase().replace(/ /g, '')}.com`,
      location: location,
      type: type,
      salary: `₹${Math.floor(Math.random() * 15) + 6} LPA - ₹${Math.floor(Math.random() * 20) + 20} LPA`,
      experience: exp,
      category: profile.category,
      description: `Join ${company} as a ${profile.title}. We are looking for talented individuals who are passionate about their work and want to grow in a fast-paced environment.`,
      skills: profile.skills,
      postedAt: `${Math.floor(Math.random() * 10) + 1} days ago`
    };
  })
];
