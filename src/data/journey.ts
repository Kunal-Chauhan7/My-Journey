export type Journey = {
  title: string;
  period: string;
  description: string;
  technologies: string[];
};

const journeyData: Journey[] = [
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
    ]
  },
  {
    title: "PlanetSpark",
    period: "July 2025 - Present",
    description:
      "Working as a Software Engineer on Galaxy, a Ruby on Rails platform powering CRM, payments, enrolments and teacher workflows. Integrated XPay and PayGlocal payment gateways with asynchronous payment-link generation, signed webhooks, HMAC verification and idempotency. Improved transactional reliability using PostgreSQL transactions and validation. Built concurrency-safe teacher lead engagement using row-level locking and lease-based ownership. Developed a biometric attendance pipeline connecting a Python edge agent to Rails ingestion APIs, with deduplication, retries, recovery and Sentry debugging.",
    technologies: [
      "Ruby on Rails",
      "PostgreSQL",
      "Sidekiq",
      "Python",
      "REST APIs",
      "HMAC",
      "Sentry"
    ]
  }
];

export default journeyData;

