// MOCK DATA for offers, blogs and patient stories.
// Every getter is async on purpose: when the backend is ready, replace the body of each function with a fetch
// (for example `return api<Blog[]>("/blogs")`) and nothing else in the site needs to change.
// Images below reuse photos from /public. Replace them with real ones.

export type Offer = { id: string; text: string; href?: string };

export type Blog = {
  slug: string; title: string; excerpt: string; category: string;
  image: string; author: string; date: string; readMins: number; body: string[];
};

export type Story = {
  id: string; name: string; treatment: string; department: string; quote: string;
  poster: string;
  /** A YouTube link, or a video file in /public (for example /videos/patient-story-1.mp4). */
  videoUrl: string;
  duration: string;
};

const OFFERS: Offer[] = [
  { id: "o1", text: "Health check-up packages: see what is included", href: "/services?type=PACKAGE" },
  { id: "o2", text: "New: request home nursing care", href: "/home-nursing" },
  { id: "o3", text: "International patients: get an estimate before you travel", href: "/international#enquiry" },
  { id: "o4", text: "Book faster in the Srishti app" },
];

const BLOGS: Blog[] = [
  {
    slug: "signs-it-is-time-for-a-heart-checkup", title: "5 signs it is time for a heart check-up", category: "Heart health",
    excerpt: "Chest discomfort is not the only warning. Here is what else to watch for, and when to see a doctor.",
    image: "/about/x-ray.jpg", author: "Srishti Hospital team", date: "2026-11-18", readMins: 4,
    body: [
      "Many people think heart trouble always starts with sharp chest pain. In reality, the signs can be quieter and easy to ignore.",
      "Watch for breathlessness during activities that used to feel easy, unusual tiredness, a racing or skipping heartbeat, swelling in the feet or ankles, and dizziness. Any of these is a good reason to book a check-up, especially if you have a family history of heart disease, high blood pressure or diabetes.",
      "A basic check-up usually starts with a conversation, blood pressure and pulse checks, and an ECG. Your doctor may suggest more tests depending on what they find.",
      "If you ever have severe chest pain, pain spreading to the arm or jaw, or sudden difficulty breathing, do not wait for an appointment. Go to the nearest emergency department straight away.",
    ],
  },
  {
    slug: "preparing-for-surgery-a-simple-checklist", title: "Preparing for surgery: a simple checklist", category: "Surgery",
    excerpt: "From the questions to ask your surgeon to what to pack, a calm guide for the days before your operation.",
    image: "/about/ot.jpg", author: "Srishti Hospital team", date: "2026-11-05", readMins: 5,
    body: [
      "Feeling nervous before surgery is normal. A little preparation can make the day smoother for you and your family.",
      "Ask your surgeon what the procedure involves, how long recovery usually takes, and what you should stop or continue taking beforehand. Bring a list of all your medicines, including supplements.",
      "Follow the fasting instructions you are given exactly. Pack comfortable clothes, your reports and ID, and keep a family member's phone number handy.",
      "Plan for help at home after you are discharged. Simple things like meals, rides and someone to check on you make recovery easier.",
    ],
  },
  {
    slug: "staying-well-in-the-monsoon", title: "Staying well in the monsoon", category: "Seasonal care",
    excerpt: "Simple habits that lower the risk of common rainy-season infections.",
    image: "/about/general-ward.jpg", author: "Srishti Hospital team", date: "2026-10-22", readMins: 3,
    body: [
      "The rainy season brings more stomach infections, colds and mosquito-borne illnesses.",
      "Drink boiled or filtered water, eat freshly cooked food, and wash fruit and vegetables well. Keep water from collecting around your home, since standing water is where mosquitoes breed.",
      "Wash your hands often, and dry your feet and skin after getting wet.",
      "See a doctor if a fever lasts more than two days, or if you have a rash, severe body pain, or repeated vomiting.",
    ],
  },
  {
    slug: "your-first-pregnancy-scans-explained", title: "Your first pregnancy scans, explained", category: "Women's health",
    excerpt: "What each scan checks, when it usually happens, and how to prepare.",
    image: "/departments/gynaecology.jpg", author: "Srishti Hospital team", date: "2026-10-08", readMins: 4,
    body: [
      "Scans are one of the ways your doctor keeps track of your pregnancy and your baby's growth.",
      "Your doctor will tell you which scans you need and when. Some are done early to confirm the pregnancy and due date, and others later to check the baby's growth and development.",
      "Wear comfortable clothes and ask whether you need a full bladder. Bring your previous reports, and write down your questions beforehand.",
      "If anything worries you between scans, such as bleeding or severe pain, contact your doctor without waiting for the next appointment.",
    ],
  },
  {
    slug: "travelling-for-treatment-what-to-pack", title: "Travelling for treatment: what to pack", category: "International care",
    excerpt: "Documents, medicines and small comforts that make a long trip for care easier.",
    image: "/about/suite-room.jpg", author: "Srishti Hospital team", date: "2026-09-25", readMins: 3,
    body: [
      "Travelling for treatment is easier when your paperwork is ready.",
      "Carry your passport and visa, medical reports and scans, a list of your medicines and their generic names, and contact details for your doctor back home.",
      "Pack comfortable clothes, a charger and a notebook for questions. If a family member is travelling with you, share the plan with them in advance.",
      "Send an enquiry before you travel so our team can talk through your plan and what to expect.",
    ],
  },
];

const STORIES: Story[] = [
  { id: "s1", name: "Meera S.", treatment: "Knee replacement", department: "Orthopaedics", quote: "The team explained every step. I never felt alone.", poster: "/about/general-ward.jpg", videoUrl: "/videos/patient-story-1.mp4", duration: "2:14" },
  { id: "s2", name: "Imran A.", treatment: "Heart care", department: "Cardiology", quote: "From the first visit to follow-up, everything was clear.", poster: "/doctors/1.jpg", videoUrl: "/videos/patient-story-2.mp4", duration: "1:48" },
  { id: "s3", name: "Sunita D.", treatment: "Maternity care", department: "Gynaecology", quote: "Caring doctors and nurses made the day special.", poster: "/departments/gynaecology.jpg", videoUrl: "/videos/patient-story-3.mp4", duration: "2:30" },
  { id: "s4", name: "Joseph O.", treatment: "Surgery, travelled from abroad", department: "International patients", quote: "My coordinator answered every question before I even landed.", poster: "/about/suite-room.jpg", videoUrl: "/videos/patient-story-4.mp4", duration: "3:02" },
  { id: "s5", name: "Ramesh P.", treatment: "Emergency care", department: "Emergency", quote: "They were ready the moment we arrived.", poster: "/about/emergency.jpg", videoUrl: "/videos/patient-story-5.mp4", duration: "1:36" },
];

export async function getOffers(): Promise<Offer[]> { return OFFERS; }
export async function getBlogs(): Promise<Blog[]> { return BLOGS; }
export async function getBlog(slug: string): Promise<Blog | undefined> { return BLOGS.find(b => b.slug === slug); }
export async function getStories(): Promise<Story[]> { return STORIES; }

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
