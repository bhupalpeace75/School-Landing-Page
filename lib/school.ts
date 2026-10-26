export const school = {
  name: "Pathivara Montessori",
  tagline: "Small steps. Confident beginnings. Lifelong learning.",
  email: "bhupal.peace75@gmail.com",
  location: "Phungling, Taplejung",
  monthlyFee: 3500,
  annualFee: 3500,
  maxChildren: 10,
};
export const money = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-NP")}`;
export function fees(quantity: number) {
  return {
    quantity,
    unitPrice: school.monthlyFee,
    monthlyTotal: school.monthlyFee * quantity,
    annualTotal: school.annualFee * quantity,
    total: (school.monthlyFee + school.annualFee) * quantity,
  };
}
export const benefits = [
  {
    title: "Curiosity comes first",
    text: "Hands-on discovery builds early language, mathematics, and a love of learning.",
    icon: "sparkles",
  },
  {
    title: "“I can do it myself”",
    text: "Everyday activities nurture independence, confidence, and problem-solving.",
    icon: "sprout",
  },
  {
    title: "Growing together",
    text: "Purposeful play supports social, emotional, and physical development.",
    icon: "heart",
  },
  {
    title: "Rooted in our community",
    text: "Local stories, songs, and nature connect learning to life in Phungling.",
    icon: "mountain",
  },
];
export const faqs = [
  [
    "What is Montessori-based education?",
    "It is a child-centered approach that encourages learning through hands-on activities, exploration, and practical life skills. Teachers guide children according to their readiness and learning pace.",
  ],
  [
    "Where will the school be located?",
    "The proposed school will be in Phungling, Taplejung. The exact address will be shared when admissions open.",
  ],
  [
    "What will my child learn?",
    "Children will explore language, early mathematics, art, music, movement, and nature while developing independence, communication, and social skills.",
  ],
  [
    "Which languages will be used?",
    "The proposed program will support Nepali and introduce English through age-appropriate activities, while respecting children’s home languages.",
  ],
  [
    "How will parents receive progress updates?",
    "The school plans to share progress through teacher observations, samples of children’s work, and regular parent–teacher meetings.",
  ],
  [
    "Will transport and full-day care be available?",
    "Optional pickup and drop-off within selected areas of Phungling are being considered, subject to safe routes and availability. Routes, hours, full-day care, and additional fees will be confirmed before enrollment.",
  ],
  [
    "What are the admission ages, fees, and school hours?",
    "The proposed monthly fee is Rs. 3,500 per child, plus an annual fee of Rs. 3,500. Admission ages, school hours, included services, and final fees will be confirmed before enrollment. No payment is collected through this website.",
  ],
];
export const testimonials = [
  {
    name: "Ram Bahadur",
    quote:
      "We appreciate the caring teachers and hands-on activities. Our child looks forward to school and enjoys sharing what they learned.",
    photo: "/images/testimonials/ram-bahadur.jpeg",
    width: 1200,
    height: 1600,
    framing: { width: "240%", left: "-73%", top: "-33%" },
  },
  {
    name: "Khadga Bista",
    quote:
      "Our daughter is becoming more independent, from organizing her belongings to completing small tasks at home.",
    photo: "/images/testimonials/sita-gurung.webp",
    width: 1080,
    height: 1350,
    framing: { width: "180%", left: "-33%", top: "-5%" },
  },
  {
    name: "Ramesh Gurung",
    quote:
      "The regular updates help us understand our child’s progress and support learning at home.",
    photo: "/images/testimonials/ramesh-gurung.png",
    width: 872,
    height: 670,
    framing: { width: "400%", left: "-97%", top: "-46%" },
  },
  {
    name: "Hari Prasad Gurung",
    quote:
      "We value how the school includes local stories, songs, and culture while helping children develop communication skills.",
    photo: "/images/testimonials/hari-prasad-gurung.png",
    width: 681,
    height: 574,
    framing: { width: "230%", left: "-115%", top: "-28%" },
  },
];
