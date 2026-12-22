// Text and contact details for the site. Confirm the venue details before launch.
// Prices, opening hours, courts and the notice bar are edited in the admin at /admin.
export const site = {
  name: "Valley Pickleball Club",
  wordmark: ["VALLEY", "PICKLEBALL CLUB"],
  area: "Mahalaxmisthan",
  city: "Lalitpur",
  country: "Nepal",
  timeZone: "Asia/Kathmandu",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Mahalaxmisthan%2C+Lalitpur%2C+Nepal",
  // Set public build-time values for the club's real contact and domain.
  whatsapp: (process.env.NEXT_PUBLIC_CLUB_WHATSAPP ?? "").replace(/\D/g, ""),
  instagramUrl:
    process.env.NEXT_PUBLIC_CLUB_INSTAGRAM_URL || "https://www.instagram.com/",
  facebookUrl:
    process.env.NEXT_PUBLIC_CLUB_FACEBOOK_URL || "https://www.facebook.com/",
  origin: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  nav: [
    { label: "About", href: "/about" },
    { label: "Membership", href: "/membership" },
    { label: "Book Now", href: "/book" },
    { label: "Tournament", href: "/tournament" },
  ],
  description:
    "Three outdoor pickleball courts in Mahalaxmisthan, Lalitpur. Explore the club, choose a court and book a session.",
  hero: {
    eyebrow: "Lalitpur’s outdoor pickleball club",
    title: ["MEET YOU", "ON COURT."],
    intro:
      "Three outdoor courts in Mahalaxmisthan, Lalitpur. Grab a paddle, bring your people, and play a little longer.",
    photos: [
      {
        src: "/images/club-courts.webp",
        alt: "Illustration of a sunlit outdoor pickleball court with two players mid-rally",
        label: "On the courts",
      },
      {
        src: "/images/courtside.webp",
        alt: "A black pickleball paddle and yellow ball beside the net",
        label: "Courtside",
      },
    ],
  },
  booking: {
    label: "Book now",
    title: "Get on court.",
    intro:
      "Pick a court and an open time. Your slot is held for you as soon as you send the request, and the club confirms it.",
  },
  courtSpecs: "44 × 20 ft playing area · 7 ft kitchen on each side",
  essentials: {
    play: "Singles & doubles",
    equipment: "Paddles, balls & water",
    included: "Equipment included",
  },
  courtSection: {
    label: "Our courts",
    title: "Find your court.",
    intro:
      "Three ways to play, from a quiet warm-up to a lively doubles match. Pick a court that feels like yours.",
  },
  // The live list comes from the database. This copy is used only if the API is off at build time.
  fallbackCourts: [
    {
      slug: "garden",
      name: "The Garden Court",
      theme: "garden",
      description:
        "Ease into your morning with a gentle rally. Our pick for first games and finding your rhythm.",
    },
    {
      slug: "center",
      name: "Center Court",
      theme: "center",
      description:
        "Bring your regular four and settle in for a doubles match in the heart of the club.",
    },
    {
      slug: "terrace",
      name: "The Terrace Court",
      theme: "terrace",
      description:
        "Round off the day with a few friends and one last game before heading home.",
    },
  ],
  about: {
    label: "About the club",
    title: "Your neighborhood court.",
    intro:
      "Valley Pickleball Club is a place to play in Mahalaxmisthan, Lalitpur. Come for an hour with a friend or bring a full doubles team.",
    heading: "Small club. Plenty of play.",
    text: "Our three outdoor courts share one simple setup. Choose your court, pick an open time, and we’ll confirm the details before you arrive. Paddles, balls and drinking water are included in every session.",
  },
  rules: [
    "Wear clean, non-marking court shoes.",
    "Wait until the rally ends before crossing a court.",
    "Call a loose ball straight away and replay the point.",
    "Finish on time and return your paddles for the next group.",
  ],
  faqs: [
    [
      "Can I play if I’m a beginner?",
      "Yes. Bring a friend, pick a court and start with a few short rallies. Paddles and balls are included.",
    ],
    [
      "What comes with my booking?",
      "Your group gets one outdoor court, loan paddles, balls and drinking water for the session.",
    ],
    [
      "Is the price per player or per court?",
      "The hourly rate covers the whole court. You can split the session with your group.",
    ],
    [
      "How do I confirm a session?",
      "Choose a court and an open time on the booking page. The slot is held for you, and you get a booking code. Your session is confirmed when the club approves it.",
    ],
    [
      "Can we play doubles?",
      "Yes. All three courts are sized for both singles and doubles.",
    ],
    [
      "What happens if it rains?",
      "Check with the club before travelling. If the court is too wet to play, ask about moving your session.",
    ],
    [
      "How can I check or cancel a booking?",
      "Open “Check a booking” at the bottom of the page and enter your booking code and mobile number. To change the time, cancel and book a new slot.",
    ],
  ],
  visit: {
    heading: "Play in Mahalaxmisthan.",
    description:
      "Find us in the Mahalaxmisthan neighborhood of Lalitpur. Ask for the court entrance when the club confirms your session.",
  },
  membership: {
    label: "Membership",
    title: "Make it a regular game.",
    intro:
      "You can play by the hour from your first visit. If your group wants a regular session, ask us about club membership.",
    passTitle: "Pay as you play",
    passText: "One court for your group, booked an hour at a time.",
    benefits: ["Choose any club court", "Paddles, balls and water included"],
    memberTitle: "Club membership",
    memberText:
      "Membership details and rates are being finalized. Tell us about your usual group size and preferred days, and we’ll get back to you.",
  },
  tournament: {
    label: "Tournament",
    title: "Bring your doubles game.",
    intro:
      "Find club tournament announcements, entry details and match schedules here.",
    status: "No upcoming dates",
    heading: "The next club tournament",
    text: "The next date and draw have yet to be announced. Ask the club about upcoming events, or book a practice session with your partner.",
  },
} as const;

export const locationLabel = [site.area, site.city].join(", ");
