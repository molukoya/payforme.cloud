/**
 * Content for the founder page at /founder.
 *
 * Shared by the React page (client/src/pages/Founder.tsx) and the server
 * (server/seo.ts), which puts the same text, meta tags and structured data
 * into the HTML so search engines can read the page without running JavaScript.
 * Edit the text here and both stay in sync.
 */

export const SITE_URL = "https://payforme.cloud";

export const founder = {
  path: "/founder",
  name: "Michael Olukoya",
  givenName: "Michael",
  familyName: "Olukoya",
  credentials: "BEng, MSc, PMP",
  jobTitle: "Founder",
  role: "Founder of Payforme",
  photo: "/michael-olukoya.jpg",
  photoAlt: "Michael Olukoya, founder of Payforme",
  ogImage: "/michael-olukoya-og.jpg",

  pageTitle: "Michael Olukoya · Founder of Payforme",
  metaDescription:
    "Michael Olukoya, BEng, MSc, PMP, is the founder of Payforme, the checkout where one person shops and someone else pays. An engineer and entrepreneur whose journey spans Africa, Europe and North America.",
  tagline:
    "Engineer, entrepreneur and technology enthusiast whose journey spans Africa, Europe and North America.",

  about: [
    "Michael Olukoya, BEng, MSc, PMP is an engineer, entrepreneur, and technology enthusiast whose journey spans Africa, Europe, and North America. Originally from Nigeria, Michael's path has taken him from studying Production Engineering at the University of Benin to pursuing advanced studies in Control, Microsystems and Microelectronics Engineering at the University of Bremen in Germany, and building an international career across multiple industries and countries.",
    "His experiences navigating different cultures, educational systems, and professional environments have shaped his perspective on innovation, problem-solving, and opportunity. From working on autonomous robotics and product development in Germany to leading complex engineering initiatives in North America, Michael has developed a multidisciplinary background in engineering, manufacturing, automation, digital transformation, and business development.",
    "Beyond his professional accomplishments, Michael's journey reflects persistence, adaptability, and an enduring commitment to growth. He is passionate about exploring ideas, challenging conventional thinking, and transforming practical problems into meaningful solutions.",
    "Today, he brings together his engineering background, international experiences, and entrepreneurial ambition to build businesses and technologies that create value, solve real-world problems, and make a lasting impact.",
  ],

  pullLine: "Transforming practical problems into meaningful solutions.",

  whyHeading: "Why Michael started Payforme",
  why: [
    "Online checkout assumes the person shopping is the person paying. Real life rarely works that way. A teenager finds what they need for school and a parent pays. Someone picks out a gift and a relative covers it. Family members living in different cities, or different countries, help each other with everyday purchases.",
    "Today the workarounds are risky and messy: reading card numbers over the phone, sharing a saved card, logging into someone else's account, or sending money first and hoping the order goes through. Card details end up in too many hands, and nobody keeps a clear record of who paid for what.",
    "Michael has spent his career finding the weak points in a process and engineering them away. Payforme applies that thinking to checkout.",
  ],

  howHeading: "What Payforme does",
  how: [
    "The buyer fills a cart at checkout and sends a secure payment link to the person who will pay.",
    "The payer sees exactly what they are paying for before they pay, with no account to create and no card details to share.",
    "Both people get a record of the purchase, and the merchant gets paid as usual.",
    "Merchants add it to their store as one more way to pay, built for gifts, families and shared purchases.",
  ],

  experienceHeading: "Background",
  experience: [
    {
      title: "Manufacturing and engineering leadership",
      text: "More than eight years of international experience in manufacturing, process development, automation and digital transformation, including leading teams of process and technical engineers, process validation, equipment reliability, Lean manufacturing and data-driven optimization.",
    },
    {
      title: "Robotics and product development",
      text: "Built mobile supermarket-inventory robot prototypes at the University of Bremen's Institute for Artificial Intelligence (now Ubica Robotics), with ROS SLAM simulation, 3D printing, CNC and laser-cut fabrication, and C++ and Raspberry Pi machine monitoring.",
    },
    {
      title: "Data, automation and software",
      text: "Works across PLCs, sensors, machine vision, Python, Power BI, machine learning and generative AI tools to turn production data into faster decisions and fewer breakdowns.",
    },
    {
      title: "Early engineering",
      text: "CAD and CFD design for the University of Benin's Shell Eco-Marathon team, microfluidics research using COMSOL, and membership of the National Society of Black Engineers.",
    },
  ],

  education: [
    { degree: "MSc, Control, Microelectronics and Microsystems", school: "University of Bremen, Germany" },
    { degree: "BEng, Production Engineering", school: "University of Benin, Nigeria" },
    { degree: "PMP, Project Management Professional", school: "Project Management Institute" },
  ],

  facts: [
    { label: "Company", value: "Payforme" },
    { label: "Journey", value: "Nigeria, Germany, North America" },
    { label: "Also founded", value: "Keyholder" },
  ],

  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/michael-olukoya-a738a091/" },
    { label: "Keyholder", url: "https://keyholder.cloud/" },
  ],

  ventures: [
    {
      name: "Keyholder",
      url: "https://keyholder.cloud/",
      text: "Property management software for Canadian landlords.",
    },
  ],

  sameAs: [
    "https://www.linkedin.com/in/michael-olukoya-a738a091/",
    "https://keyholder.cloud/michael-olukoya",
  ],

  knowsAbout: [
    "Payments",
    "Checkout",
    "Startups",
    "Manufacturing engineering",
    "Process engineering",
    "Automation",
    "Robotics",
    "Digital transformation",
    "Project management",
  ],

  alumniOf: ["University of Bremen", "University of Benin"],
} as const;

export const founderUrl = `${SITE_URL}${founder.path}`;

/** schema.org graph: ProfilePage about a Person who founded the Payforme Organization. */
export function founderStructuredData() {
  const personId = `${founderUrl}#person`;
  const orgId = `${SITE_URL}/#org`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: founder.name,
        givenName: founder.givenName,
        familyName: founder.familyName,
        honorificSuffix: founder.credentials,
        url: founderUrl,
        image: `${SITE_URL}${founder.photo}`,
        jobTitle: founder.jobTitle,
        description: founder.metaDescription,
        worksFor: { "@id": orgId },
        founderOf: { "@id": orgId },
        alumniOf: founder.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })),
        hasCredential: {
          "@type": "EducationalOccupationalCredential",
          name: "Project Management Professional (PMP)",
        },
        knowsAbout: [...founder.knowsAbout],
        sameAs: [...founder.sameAs],
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Payforme",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon-512.png`,
        founder: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${founderUrl}#page`,
        url: founderUrl,
        name: founder.pageTitle,
        description: founder.metaDescription,
        mainEntity: { "@id": personId },
        about: { "@id": personId },
        inLanguage: "en",
      },
    ],
  };
}
