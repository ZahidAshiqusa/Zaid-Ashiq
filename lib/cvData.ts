export interface CvSkillGroup {
  category: string;
  items: string[];
}

export interface CvProfileData {
  fullName: string;
  fatherName: string;
  dateOfBirth: string;
  title: string;
  mobile: string;
  phoneE164: string;
  whatsappNormalized: string;
  email: string;
  locationShort: string;
  address: string;
  summary: string;
  education: {
    degree: string;
    institution: string;
    year: string;
  };
  certification: {
    name: string;
    status: string;
    year: string;
  };
  experience: {
    role: string;
    highlights: string[];
  };
  coreSkills: CvSkillGroup[];
}

export const ZAHID_CV_DATA: CvProfileData = {
  fullName: 'Zahid Hussain',
  fatherName: 'Muhammad Ashiq',
  dateOfBirth: '05 March, 2006',
  title: 'E-Commerce, Web Implementation & Digital Advertising Specialist',
  mobile: '03299931199',
  phoneE164: '+923299931199',
  whatsappNormalized: '923299931199',
  email: 'Zahidashiqusa@gmail.com',
  locationShort: 'Mauza Sheli Gharbi, Chishtian, Bahawalnagar',
  address: 'Mauza Sheli Gharbi, Tehsil Chishtian, District Bahawalnagar',
  summary:
    'Results-driven E-Commerce, Web Implementation, and Digital Advertising Specialist with 10 years of extensive computer experience. Proven expertise in building and managing e-commerce stores, handling stock and inventory management, executing web implementations and third-party integrations, and running targeted Google Ads and Facebook Ads campaigns. Combines deep technical proficiency with certified soft skills to deliver efficient digital operations and measurable business growth.',
  education: {
    degree: 'Intermediate',
    institution: 'City College Hasilpur',
    year: '2023',
  },
  certification: {
    name: 'Soft Skills Certificate',
    status: 'Certified',
    year: '2025',
  },
  experience: {
    role: 'E-Commerce, Web Implementation & Digital Advertising Specialist',
    highlights: [
      'Manage end-to-end e-commerce operations and stock management, maintaining accurate inventory records, product catalogs, and order fulfillment workflows.',
      'Execute web implementations and configure third-party integrations across websites, payment systems, and tracking tools.',
      'Plan, launch, and optimize paid digital advertising campaigns on Google Ads and Facebook Ads to drive targeted traffic and online sales.',
      'Apply 10 years of comprehensive computer proficiency to resolve technical issues, streamline daily operations, and maintain reliable digital systems.',
    ],
  },
  coreSkills: [
    {
      category: 'E-Commerce & Inventory Operations',
      items: [
        'E-Commerce Store Management',
        'Stock Management & Inventory Control',
        'Product Listing & Order Workflows',
      ],
    },
    {
      category: 'Web & Technical Execution',
      items: [
        'Web Implementation',
        'Third-Party System & Tool Integrations',
        'Technical Troubleshooting',
        'Advanced Computer Operations (10 Years Heavy Experience)',
      ],
    },
    {
      category: 'Digital Advertising',
      items: [
        'Google Advertising (Google Ads)',
        'Facebook Advertising (Meta Ads)',
        'Campaign Setup & Optimization',
      ],
    },
    {
      category: 'Professional Skills',
      items: [
        'Certified Soft Skills',
        'Client Communication',
        'Problem Solving',
        'Workflow Coordination',
      ],
    },
  ],
};
