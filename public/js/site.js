// Shared website interactions: mobile navigation, language, package search and hero slideshow.
const menuButton = document.getElementById("mobileMenu");
const nav = document.getElementById("mainNav");
if (menuButton && nav) menuButton.addEventListener("click", () => nav.classList.toggle("open"));

const translations = {
  en: {
    home:"Home", packages:"All packages", gallery:"Gallery", login:"Admin login", journeys_care:"Journeys with care",
    hero_eyebrow:"PILGRIMAGE · FAMILY TOURS · GROUP TRAVEL", explore_packages:"Explore tour packages", contact_us:"Contact us", based_in:"Based in",
    thoughtful_planning:"Thoughtful planning", clear_information:"Clear tour information", personal_assistance:"Personal assistance", talk_team:"Talk directly with our team", group_journeys:"Group journeys", upcoming_departures:"Ask about upcoming departures",
    explore:"EXPLORE", featured_packages:"Featured tour packages", view_all_packages:"View all packages →", plan_together:"LET'S PLAN TOGETHER", memorable_journey:"Your next memorable journey starts here.", journey_description:"Tell us your destination and preferred dates. Our team will help you understand the available travel options.", find_tour:"Find a tour",
    travel_moments:"TRAVEL MOMENTS", see_all_photos:"See all photos →", customer_experiences:"CUSTOMER EXPERIENCES", customer_reviews:"What our customers tell about us", no_reviews:"Customer reviews will appear here after they are approved by the administrator.", share_experience:"Share your experience →", share_review:"Share your review", your_name:"Your name", rating:"Rating", excellent:"5 - Excellent", very_good:"4 - Very good", good:"3 - Good", fair:"2 - Fair", poor:"1 - Poor", your_feedback:"Your feedback", submit_review:"Submit review",
    about_perfect:"ABOUT PERFECT TRAVELS", travel_with_care:"Travel with care, from planning to return.", contact_confirmation:"Contact our team to confirm current departure dates, package inclusions and booking terms.", ready_trip:"Ready to plan your trip?", call:"Call", or_email:"or email", whatsapp:"Chat on WhatsApp",
    quick_links:"Quick links", contact_details:"Contact details", visit_connect:"Visit & connect", footer_tagline:"Making every journey comfortable, memorable and meaningful.", footer_visit_text:"For bookings, group tours and travel assistance, get in touch with our team.", footer_disclaimer:"Package details and prices must be confirmed before booking."
  },
  hi: {
    home:"होम", packages:"सभी पैकेज", gallery:"गैलरी", login:"एडमिन लॉगिन", journeys_care:"सहज और यादगार यात्राएँ",
    hero_eyebrow:"तीर्थ यात्रा · पारिवारिक टूर · समूह यात्रा", explore_packages:"यात्रा पैकेज देखें", contact_us:"संपर्क करें", based_in:"हमारा कार्यालय",
    thoughtful_planning:"सोच-समझकर योजना", clear_information:"यात्रा की पूरी जानकारी", personal_assistance:"व्यक्तिगत सहायता", talk_team:"हमारी टीम से सीधे बात करें", group_journeys:"समूह यात्राएँ", upcoming_departures:"आगामी यात्राओं की जानकारी लें",
    explore:"देखें", featured_packages:"विशेष यात्रा पैकेज", view_all_packages:"सभी पैकेज देखें →", plan_together:"आइए मिलकर योजना बनाएँ", memorable_journey:"आपकी अगली यादगार यात्रा यहीं से शुरू होती है।", journey_description:"हमें अपना पसंदीदा गंतव्य और यात्रा की तारीखें बताएँ। हमारी टीम आपको उपलब्ध यात्रा विकल्पों की जानकारी देगी।", find_tour:"यात्रा खोजें",
    travel_moments:"यात्रा की यादें", see_all_photos:"सभी तस्वीरें देखें →", customer_experiences:"ग्राहकों के अनुभव", customer_reviews:"हमारे ग्राहक हमारे बारे में क्या कहते हैं", no_reviews:"प्रशासक द्वारा स्वीकृत होने के बाद ग्राहकों की समीक्षाएँ यहाँ दिखाई देंगी।", share_experience:"अपना अनुभव साझा करें →", share_review:"अपनी समीक्षा लिखें", your_name:"आपका नाम", rating:"रेटिंग", excellent:"5 - उत्कृष्ट", very_good:"4 - बहुत अच्छा", good:"3 - अच्छा", fair:"2 - ठीक-ठाक", poor:"1 - खराब", your_feedback:"आपकी प्रतिक्रिया", submit_review:"समीक्षा भेजें",
    about_perfect:"परफेक्ट ट्रैवल्स के बारे में", travel_with_care:"योजना से लेकर वापसी तक, आपकी यात्रा का पूरा ध्यान।", contact_confirmation:"वर्तमान यात्रा तिथियों, पैकेज में शामिल सुविधाओं और बुकिंग की शर्तों की पुष्टि के लिए हमारी टीम से संपर्क करें।", ready_trip:"क्या आप अपनी यात्रा की योजना बनाने के लिए तैयार हैं?", call:"कॉल करें", or_email:"या ईमेल करें", whatsapp:"व्हाट्सऐप पर बात करें",
    quick_links:"महत्वपूर्ण लिंक", contact_details:"संपर्क विवरण", visit_connect:"संपर्क और सहायता", footer_tagline:"हर यात्रा को आरामदायक, यादगार और खास बनाना हमारा उद्देश्य है।", footer_visit_text:"बुकिंग, समूह यात्रा और यात्रा सहायता के लिए हमारी टीम से संपर्क करें।", footer_disclaimer:"बुकिंग से पहले पैकेज का विवरण और कीमत की पुष्टि अवश्य करें।"
  }
};

let currentLanguage = localStorage.getItem("websiteLanguage") || "en";
function changeLanguage(language) {
  currentLanguage = language;
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.getAttribute("data-i18n");
    if (translations[language] && translations[language][key]) element.textContent = translations[language][key];
  });
  const button = document.getElementById("languageToggle");
  if (button) button.textContent = language === "en" ? "हिंदी" : "English";
  document.documentElement.lang = language;
  localStorage.setItem("websiteLanguage", language);
}
changeLanguage(currentLanguage);
const languageButton = document.getElementById("languageToggle");
if (languageButton) languageButton.addEventListener("click", () => changeLanguage(currentLanguage === "en" ? "hi" : "en"));

// Rotate hero photos every 3.8 seconds. It gracefully does nothing if no slides exist.
const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
if (heroSlides.length > 1) {
  let activeSlide = Math.max(0, heroSlides.findIndex(slide => slide.classList.contains("active")));
  window.setInterval(() => {
    heroSlides[activeSlide].classList.remove("active");
    activeSlide = (activeSlide + 1) % heroSlides.length;
    heroSlides[activeSlide].classList.add("active");
  }, 3800);
}

// Filter package cards by their visible text.
const search = document.getElementById("packageSearch");
const cards = document.getElementById("packageCards");
if (search && cards) search.addEventListener("input", () => {
  const query = search.value.toLowerCase().trim(); let visible = 0;
  cards.querySelectorAll(".package-card").forEach(card => { const show = card.textContent.toLowerCase().includes(query); card.hidden = !show; if (show) visible++; });
  const count = document.getElementById("packageCount"); if (count) count.textContent = `${visible} package(s)`;
});
