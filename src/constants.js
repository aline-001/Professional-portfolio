export const CV_DATA = {
  // Personal Info
  name: "Asimwe Aline",
  role: "IoT, Cloud & Full-Stack Developer",
  email: "asimwealine2004@gmail.com",
  phone: "+250 790045937",
  github: "https://github.com/aline-001",
  linkedin: "https://www.linkedin.com/in/asimwe-aline-551b1342b",
  instagram: "https://www.instagram.com/alineasiimwe/",
  location: "Kigali, Rwanda",

  bio: "I am a final-year IT student at the University of Rwanda and CTO of FalconAid Tech, where I build a smart first aid kit that talks people through an emergency. I work across devices, cloud and web: ESP32 firmware, automated pipelines and full-stack apps.",

  summary: "I started in web development, and my internship at UR UniPod led me to the work I enjoy most: connecting hardware to the cloud and automating how systems are built and published. I also love teaching, especially girls who are starting out in tech.",

  // Experience
  experience: [
    {
      title: "Co-founder & CTO",
      company: "FalconAid Tech",
      location: "Rwanda",
      period: "Jun 2026 - Present",
      program: "SmartAid Kit",
      highlights: [
        "Lead technology and product development for a smart first aid kit that gives spoken, step-by-step guidance and works offline",
        "Chose the kit's hardware and write its firmware in C for the ESP32-S3, with a bridge that passes updates to kits over ESP-NOW",
        "Wrote the matching logic that recognises 20 emergencies from 511 spoken phrases, and asks the user to clarify instead of guessing"
      ]
    },
    {
      title: "IoT & Cloud Infrastructure Intern",
      company: "UR UniPod, DARHO Program",
      location: "Kigali, Rwanda",
      period: "Sep 2026 - Present",
      highlights: [
        "Helped build a requirements traceability system with StrictDoc, Python and Baserow that links code to requirements",
        "Wrote the scripts that generate the traceability matrix and publish it to a live website",
        "Work with Docker and Jenkins to automate builds and publishing"
      ]
    },
    {
      title: "Full-Stack Software Engineering Intern",
      company: "Fluxify Ltd",
      location: "Kigali, Rwanda",
      period: "Oct 2025 - Dec 2025",
      highlights: [
        "Built web pages with React, JavaScript, HTML and CSS from the team's UI/UX designs",
        "Connected the front end to Node.js and PHP APIs and MySQL databases",
        "Took part in testing and code reviews, using Git and GitHub with the team"
      ]
    },
    {
      title: "Full-Stack Trainer",
      company: "Tech Tonic Africa",
      location: "Kigali, Rwanda",
      period: "Aug 2025",
      program: "DevX Girls Summer Camp 2025",
      highlights: [
        "Taught web development (HTML, Tailwind CSS, Node.js, TypeScript) to girls starting out in tech",
        "Showed students how to design in Figma before writing code, and mentored them through their own projects",
        "Received a Certificate of Recognition for teaching and mentorship"
      ]
    }
  ],

  // Education and training
  education: [
    {
      school: "University of Rwanda - College of Science and Technology",
      degree: "Bachelor of Science in Information Technology",
      period: "Jun 2023 - Jul 2027 (expected)",
      location: "Kigali, Rwanda",
      highlights: [
        "Mastercard Foundation Scholar",
        "Focus on software development, networking, cloud computing and IoT"
      ]
    },
    {
      school: "Carnegie Mellon University Africa",
      degree: "Bridge Program",
      period: "Sep 2026 - Nov 2026",
      location: "Kigali, Rwanda",
      highlights: [
        "Edge computing and IoT, including training models for edge devices with Edge Impulse",
        "Academic writing, presentation, pitching and public speaking"
      ]
    },
    {
      school: "DARHO Program with UR UniPod",
      degree: "Advanced IoT & Cloud Integration",
      period: "May 2026 - Aug 2026",
      location: "Kigali, Rwanda",
      highlights: [
        "Built IoT systems that send data from devices to the cloud",
        "Presented a final project showing real-time data transfer from hardware to the cloud"
      ]
    },
    {
      school: "DARHO Program with UR UniPod",
      degree: "Embedded Systems & IoT Fundamentals",
      period: "Oct 2025 - Dec 2025",
      location: "Kigali, Rwanda",
      highlights: [
        "Microcontroller programming, sensors and circuits, with a working monitoring prototype"
      ]
    }
  ],

  certificates: [
    "Cisco Networking",
    "freeCodeCamp Web Development",
    "Generative AI (Foundations, Medium and Master), Ingazi with Microsoft Learning and Accenture",
    "She Can Code, Igire Rwanda"
  ],

  // Leadership and speaking
  leadership: [
    {
      title: "Founder, EmpowerHer Initiative",
      period: "2026",
      desc: "Supports primary-school girls in my home village with school materials and school feeding fees."
    },
    {
      title: "Moderator, CDE Rwanda",
      period: "Nov 2026",
      desc: "Breaking Barriers to Economic Freedom: Creating Opportunities for Women and Young Entrepreneurs in Rwanda."
    },
    {
      title: "Panelist, CDE Rwanda",
      period: "Apr 2026",
      desc: "Advancing Women's Economic Empowerment through Free Trade and Property Rights in Rwanda."
    }
  ],

  skills: [
    {
      category: "IoT & Edge AI",
      items: ["ESP32", "ESP-IDF", "Embedded C", "Sensors", "Edge Impulse", "Model training", "OTA updates"]
    },
    {
      category: "DevOps & Tools",
      items: ["Docker", "Jenkins", "Shell scripting", "Git", "GitHub", "StrictDoc"]
    },
    {
      category: "Programming Languages",
      items: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript", "PHP"]
    },
    {
      category: "Web & Backend",
      items: ["React", "Tailwind CSS", "Node.js", "NestJS", "Django", "Spring Boot", "REST APIs"]
    },
    {
      category: "Databases",
      items: ["PostgreSQL", "MySQL", "SQLite", "Prisma"]
    },
    {
      category: "Design",
      items: ["Figma", "UI/UX design", "Logos & branding"]
    }
  ],

  projects: [
    {
      title: "SmartAid Kit",
      cat: "IoT & AI",
      desc: "A smart first aid kit from FalconAid Tech. You say what happened, and it talks you through first aid step by step, even offline. Currently a working prototype.",
      tech: ["ESP32-S3", "C", "Speech recognition", "IoT"]
    },
    {
      title: "MDG Shoe Laundry",
      cat: "Web Apps",
      desc: "A full-stack platform for a shoe cleaning business. Customers book and track orders and leave reviews, while staff manage orders, services and payments from a dashboard.",
      tech: ["React", "TypeScript", "NestJS", "Prisma", "PostgreSQL"],
      link: "https://github.com/aline-001/MDG-COMPANY-LTD"
    },
    {
      title: "Requirements Traceability Pipeline",
      cat: "DevOps",
      desc: "Collects project requirements in Baserow, links them to code with StrictDoc, then works out test coverage and publishes the results as a website.",
      tech: ["Python", "StrictDoc", "Docker", "Jenkins", "Shell"],
      link: "https://github.com/aline-001/requirements-pipeline"
    },
    {
      title: "Ukuri AI",
      cat: "IoT & AI",
      desc: "An exam monitoring system that flags cheating using object, behaviour and sound detection, built by a team in the CMU-Africa Bridge Program. I trained the behaviour detection model.",
      tech: ["Machine learning", "Edge AI"]
    },
    {
      title: "CivicConnect",
      cat: "Web Apps",
      desc: "Lets citizens send complaints or feedback to government agencies and follow their status. Officials review and respond from an admin dashboard.",
      tech: ["Django", "Python", "JavaScript", "SQLite"],
      link: "https://github.com/aline-001/civicConnect"
    },
    {
      title: "RFID Gaming & Payment System",
      cat: "Desktop",
      desc: "A Qt desktop app that reads RFID cards, handles payments and controls LED matrix and LCD displays over a serial connection.",
      tech: ["C++", "Qt", "SQLite", "RFID"],
      link: "https://github.com/aline-001/Payment-System-Desktop-App"
    },
    {
      title: "Property Management System",
      cat: "Web Apps",
      desc: "A Django app for managing properties, units, tenants and leases.",
      tech: ["Django", "Python", "SQLite"],
      link: "https://github.com/aline-001/my-enhanced-property-management"
    },
    {
      title: "Dream Home",
      cat: "Web Apps",
      desc: "A real estate management system with a login and an admin dashboard for managing records.",
      tech: ["PHP", "MySQL", "JavaScript"],
      link: "https://github.com/aline-001/dream-home-project"
    },
    {
      title: "Élégance Lady",
      cat: "Web Apps",
      desc: "An online boutique for women's fashion.",
      tech: ["React", "Django", "Node.js"]
    },
    {
      title: "MediVistaX",
      cat: "Web Apps",
      desc: "A healthcare platform idea in progress, connecting patients with doctors, medication delivery and counselling.",
      tech: ["React", "Node.js", "MySQL", "Tailwind CSS"]
    }
  ],

  languages: [
    { name: "English", level: 5 },
    { name: "Kinyarwanda", level: 5 }
  ],

  softSkills: [
    "Communication and presentation",
    "Pitching and public speaking",
    "Teaching and mentoring",
    "Teamwork",
    "Problem solving",
    "Quick learner"
  ],

  hobbies: [
    "UI/UX and logo design",
    "Learning new technologies",
    "Mentoring girls in tech"
  ]
};
