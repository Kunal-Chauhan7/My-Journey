export type Journey = {
  title: string;
  period: string;
  description: string;
  technologies: string[];
  highlights: string[];
};

const journeyData: Journey[] = [
  {
    title: "Bhiwani",
    period: "2003",
    description: "My birthplace and the place where my journey began.",
    technologies: [],
    highlights: [
      "Born on 1 June 2003 in Bhiwani.",
      "Father: Pardeep Kumar Chauhan.",
      "Mother: Rekha Devi."
    ]
  },
  {
    title: "10th Grade",
    period: "2019",
    description: "The beginning of my education journey and academic foundations.",
    technologies: [],
    highlights: [
      "Completed 10th grade in 2019."
    ]
  },
  {
    title: "12th Grade",
    period: "2021",
    description: "Completed 12th grade before beginning a degree in Computer Science and Engineering.",
    technologies: [],
    highlights: [
      "Completed 12th grade in 2021.",
      "Progressed to a BE in Computer Science and Engineering."
    ]
  },
  {
    title: "Chandigarh University",
    period: "2021 - 2025",
    description:
      "Pursued a Bachelor of Engineering in Computer Science and Engineering. Explored programming, web development, IoT and Artificial Intelligence.",
    technologies: [
      "C++",
      "Java",
      "Python",
      "React.js",
      "IoT",
      "AI/ML"
    ],
    highlights: [
      "Completed a BE in Computer Science and Engineering.",
      "Built foundations in programming, web development, IoT, and AI/ML."
    ]
  },
  {
    title: "DSP Coders",
    period: "August 2024 - November 2024",
    description:
      "Worked as a software development intern, building web applications using the MERN stack and Next.js.",
    technologies: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "Next.js"
    ],
    highlights: [
      "Completed a software development internship.",
      "Built web applications with the MERN stack and Next.js."
    ]
  },
  {
    title: "Cognizant",
    period: "March 2025 - June 2025",
    description:
      "Worked as a Programmer Analyst Trainee, developing and maintaining web applications using JSP and Servlets. Implemented authentication, login functionality, session handling and secure access control.",
    technologies: [
      "Java",
      "JSP",
      "Servlets"
    ],
    highlights: [
      "Worked as a Programmer Analyst Trainee.",
      "Implemented authentication, session handling, and access control.",
      "Integrated backend logic with frontend application flows."
    ]
  },
  {
    title: "PlanetSpark",
    period: "July 2025 - Present",
    description:
      "Building Galaxy, a Ruby on Rails platform for CRM, payments, enrolments, and teacher workflows.",
    technologies: [
      "Ruby on Rails",
      "PostgreSQL",
      "Sidekiq",
      "Python",
      "REST APIs",
      "HMAC",
      "Sentry"
    ],
    highlights: [
      "Integrated XPay and PayGlocal with asynchronous payment links, signed webhooks, HMAC verification, and idempotency.",
      "Improved payment reliability with PostgreSQL transactions, validation, and row-level locking.",
      "Built biometric attendance ingestion from a Python edge agent with deduplication, retries, and recovery.",
      "Used Sentry monitoring to investigate and recover from errors."
    ]
  }
];

export default journeyData;

