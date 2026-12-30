// Optional starter content import. Run: node scripts/seed.js
// Existing packages are inserted only when the database has no packages.
const db = require("../db");

const count = db.prepare("SELECT COUNT(*) AS n FROM packages").get().n;
if (count > 0) {
  console.log("Packages already exist. No seed data inserted.");
  process.exit(0);
}

const packages = [
  {
    title:"Jagannath Puri Yatra", slug:"jagannath-puri-yatra",
    short_description:"4-day sleeper-bus journey from Dhamtari covering Hirakud, Sambalpur, Konark, Puri, Bhubaneswar and Nrusinghanath.",
    description:"A pilgrimage journey from Dhamtari covering Hirakud, Sambalpur, Konark, Puri, Bhubaneswar and Nrusinghanath.",
    duration:"4 Days", price:4500,
    image:"https://images.unsplash.com/photo-1567157577867-05f3f9e3a6f8?auto=format&fit=crop&w=1100&q=80",
    itinerary:"Day 1: Leave Dhamtari at 9:30 pm; sightseeing begins (see the journey PDF).\nDay 2: Jagannath Temple darshan; overnight stay at a dharamshala in Puri.\nDay 3: Morning sea bath, onward journey and overnight travel by bus.\nDay 4: Return to Dhamtari around 6–7 pm.",
    inclusions:"8 meals (lunch and dinner) are included.",
    exclusions:"Breakfast is not included.",
    booking_notes:"Booking requires ₹2,000 advance and an Aadhaar photocopy. Full fare applies to a 10-year-old child. Confirm current terms before booking.",
    pdf_url:"https://perfect-travels-puri.sahulakshy17.chatgpt.site/Perfect_Travels_Puri_Yatra.pdf", featured:1
  },
  {
    title:"Ujjain and Omkareshwar", slug:"ujjain-omkareshwar",
    short_description:"Visit Mahakaleshwar Jyotirlinga and Omkareshwar for a memorable pilgrimage.",
    description:"A pilgrimage to Mahakaleshwar Jyotirlinga and Omkareshwar. Contact Perfect Travels for the detailed route and travel plan.",
    duration:"3 Days", price:6500,
    image:"https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1100&q=80",
    itinerary:"Please contact us for the current day-wise itinerary.",
    booking_notes:"Please confirm departure date, availability, inclusions and fare before booking.", featured:1
  },
  {
    title:"Ayodhya and Kashi", slug:"ayodhya-kashi",
    short_description:"A spiritual journey including Ram Mandir, Kashi Vishwanath and Ganga Aarti.",
    description:"A spiritual journey covering Ayodhya and Varanasi. Contact the agency for a complete itinerary.",
    duration:"5 Days", price:12500,
    image:"https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1100&q=80",
    itinerary:"Please contact us for the current day-wise itinerary.",
    booking_notes:"Please confirm departure date, availability, inclusions and fare before booking.", featured:1
  },
  {
    title:"Char Dham Yatra", slug:"char-dham-yatra",
    short_description:"A pilgrimage covering Yamunotri, Gangotri, Kedarnath and Badrinath.",
    description:"A Himalayan pilgrimage covering the four sacred destinations. Contact us for the current route, season and travel arrangements.",
    duration:"12 Days", price:38000,
    image:"https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1100&q=80",
    itinerary:"Please contact us for the current day-wise itinerary.",
    booking_notes:"Please confirm departure date, availability, inclusions, health and travel requirements, and fare before booking.", featured:0
  },
  {
    title:"Vaishno Devi", slug:"vaishno-devi",
    short_description:"A pilgrimage to Mata Vaishno Devi with a stay in Katra.",
    description:"A pilgrimage to Mata Vaishno Devi. Contact Perfect Travels for the current itinerary and travel arrangements.",
    duration:"5 Days", price:11000,
    image:"https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=1100&q=80",
    itinerary:"Please contact us for the current day-wise itinerary.",
    booking_notes:"Please confirm departure date, availability, inclusions and fare before booking.", featured:0
  }
];

const insert = db.prepare(`INSERT INTO packages
(title,slug,short_description,description,duration,price,image,itinerary,inclusions,exclusions,booking_notes,pdf_url,featured,active)
VALUES (@title,@slug,@short_description,@description,@duration,@price,@image,@itinerary,@inclusions,@exclusions,@booking_notes,@pdf_url,@featured,1)`);
const addAll = db.transaction(items => items.forEach(item => insert.run({
  inclusions:"", exclusions:"", booking_notes:"", pdf_url:"", ...item
})));
addAll(packages);

const gallery = [
  ["Temple and river","https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80"],
  ["Indian heritage","https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80"],
  ["Mountain journey","https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80"],
  ["Sacred places","https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=900&q=80"],
  ["A journey to remember","https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=900&q=80"]
];
const addPhoto = db.prepare("INSERT INTO gallery(title,image) VALUES(?,?)");
gallery.forEach(photo => addPhoto.run(...photo));

console.log("Inserted 5 starter packages and 5 sample gallery photos.");
db.close();
