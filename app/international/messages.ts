import { navigationCopy } from "./navigationCopy";
import { travelCopy } from "./travelCopy";
import { enquiryCopy } from "./enquiryCopy";
import { careCopy } from "./careCopy";

export const messages: Record<string, Record<"ar" | "fr" | "sw" | "si", string>> = {
  ...careCopy,
  ...navigationCopy,
  ...travelCopy,
  ...enquiryCopy,
  "Care in Jaipur, for patients worldwide.": {
    "ar": "رعاية في جايبور للمرضى من كل أنحاء العالم.",
    "fr": "À Jaipur, des soins pour les patients du monde entier.",
    "sw": "Matibabu mjini Jaipur kwa wagonjwa kutoka kote duniani.",
    "si": "ලොව පුරා රෝගීන්ට ජයිපූර්හි සත්කාර."
  },
  "Select your country on the map to read this page in your language.": {
    "ar": "اختر بلدك على الخريطة لقراءة الصفحة بلغتك.",
    "fr": "Choisissez votre pays sur la carte pour lire cette page dans votre langue.",
    "sw": "Chagua nchi yako kwenye ramani ili usome ukurasa huu kwa lugha yako.",
    "si": "ඔබේ භාෂාවෙන් මෙම පිටුව කියවීමට සිතියමේ ඔබේ රට තෝරන්න."
  },
  "Language": {
    "ar": "اللغة",
    "fr": "Langue",
    "sw": "Lugha",
    "si": "භාෂාව"
  },
  "Select a country": {
    "ar": "اختر بلداً",
    "fr": "Choisir un pays",
    "sw": "Chagua nchi",
    "si": "රටක් තෝරන්න"
  },
  "DR Congo": {
    "ar": "الكونغو د.",
    "fr": "RD Congo",
    "sw": "DR Kongo",
    "si": "කොංගෝ"
  },
  "Democratic Republic of the Congo": {
    "ar": "جمهورية الكونغو الديمقراطية",
    "fr": "République démocratique du Congo",
    "sw": "Jamhuri ya Kidemokrasia ya Kongo",
    "si": "කොංගෝ ප්‍රජාතන්ත්‍රවාදී ජනරජය"
  },
  "Kenya": {
    "ar": "كينيا",
    "fr": "Kenya",
    "sw": "Kenya",
    "si": "කෙන්යාව"
  },
  "Sudan": {
    "ar": "السودان",
    "fr": "Soudan",
    "sw": "Sudani",
    "si": "සුඩානය"
  },
  "Yemen": {
    "ar": "اليمن",
    "fr": "Yémen",
    "sw": "Yemeni",
    "si": "යේමනය"
  },
  "Sri Lanka": {
    "ar": "سريلانكا",
    "fr": "Sri Lanka",
    "sw": "Sri Lanka",
    "si": "ශ්‍රී ලංකාව"
  },
  "Syria": {
    "ar": "سوريا",
    "fr": "Syrie",
    "sw": "Syria",
    "si": "සිරියාව"
  },
  "Iraq": {
    "ar": "العراق",
    "fr": "Irak",
    "sw": "Iraki",
    "si": "ඉරාකය"
  },
  "India": {
    "ar": "الهند",
    "fr": "Inde",
    "sw": "India",
    "si": "ඉන්දියාව"
  },
  "Send an enquiry": {
    "ar": "أرسل استفساراً",
    "fr": "Envoyer une demande",
    "sw": "Tuma swali",
    "si": "විමසීමක් යවන්න"
  },
  "Send us your enquiry": {
    "ar": "أرسل لنا استفسارك",
    "fr": "Envoyez-nous votre demande",
    "sw": "Tutumie swali lako",
    "si": "ඔබේ විමසීම අපට එවන්න"
  },
  "Tell us what you need and where you are. We will reply by email or phone.": {
    "ar": "أخبرنا بما تحتاج إليه وأين تقيم. سنرد بالبريد الإلكتروني أو الهاتف.",
    "fr": "Dites-nous où vous êtes et ce dont vous avez besoin. Nous répondrons par courriel ou téléphone.",
    "sw": "Tuambie ulipo na unachohitaji. Tutajibu kwa barua pepe au simu.",
    "si": "ඔබ සිටින ස්ථානය සහ අවශ්‍ය සේවාව අපට කියන්න. අපි ඊමේල් හෝ දුරකථනයෙන් පිළිතුරු දෙන්නෙමු."
  },
  "Get directions": {
    "ar": "الاتجاهات",
    "fr": "Itinéraire",
    "sw": "Pata maelekezo",
    "si": "මාර්ගය බලන්න"
  },
  "Emergency care is open 24×7.": {
    "ar": "الطوارئ متاحة على مدار الساعة.",
    "fr": "Urgences ouvertes 24 h/24, 7 j/7.",
    "sw": "Huduma ya dharura saa zote kila siku.",
    "si": "හදිසි සේවා දිනපතා පැය 24 පුරාම."
  },
  "Patient helpline": {
    "ar": "خط مساعدة المرضى",
    "fr": "Assistance aux patients",
    "sw": "Msaada kwa wagonjwa",
    "si": "රෝගී උපකාරක සේවාව"
  },
  "Accredited hospital": {
    "ar": "مستشفى معتمد",
    "fr": "Hôpital accrédité",
    "sw": "Hospitali iliyoidhinishwa",
    "si": "පිළිගත් රෝහලක්"
  },
  "100 beds": {
    "ar": "١٠٠ سرير",
    "fr": "100 lits",
    "sw": "Vitanda 100",
    "si": "ඇඳන් 100ක්"
  },
  "Multispecialty hospital": {
    "ar": "مستشفى متعدد التخصصات",
    "fr": "Hôpital multidisciplinaire",
    "sw": "Hospitali ya taaluma nyingi",
    "si": "බහුවිධ විශේෂඥ සේවා"
  },
  "24×7 emergency": {
    "ar": "طوارئ ٢٤ ساعة",
    "fr": "Urgences 24 h/24",
    "sw": "Dharura saa 24",
    "si": "පැය 24 හදිසි සේවාව"
  },
  "With ambulance services": {
    "ar": "مع خدمة الإسعاف",
    "fr": "Avec service d’ambulance",
    "sw": "Pamoja na ambulansi",
    "si": "ගිලන් රථ සේවාව සමඟ"
  },
  "Why patients choose Srishti": {
    "ar": "لماذا يختار المرضى سريشتي؟",
    "fr": "Pourquoi choisir Srishti ?",
    "sw": "Kwa nini wagonjwa huchagua Srishti",
    "si": "රෝගීන් Srishti තෝරාගන්නේ ඇයි?"
  },
  "What we treat": {
    "ar": "تخصصاتنا",
    "fr": "Nos spécialités",
    "sw": "Taaluma zetu",
    "si": "අපගේ විශේෂඥ සේවා"
  },
  "International patient services": {
    "ar": "خدمات المرضى الدوليين",
    "fr": "Services aux patients internationaux",
    "sw": "Huduma kwa wagonjwa wa kimataifa",
    "si": "විදේශීය රෝගීන් සඳහා සේවා"
  },
  "Request an estimate": {
    "ar": "اطلب تقدير التكلفة",
    "fr": "Demander un devis",
    "sw": "Omba makadirio",
    "si": "ඇස්තමේන්තුවක් ඉල්ලන්න"
  },
  "Help desk & FAQs": {
    "ar": "المساعدة والأسئلة الشائعة",
    "fr": "Aide et questions fréquentes",
    "sw": "Msaada na maswali ya kawaida",
    "si": "උපකාර සහ නිතර අසන ප්‍රශ්න"
  },
  "Insurance partner network": {
    "ar": "شبكة شركاء التأمين",
    "fr": "Réseau d’assureurs",
    "sw": "Washirika wa bima",
    "si": "රක්ෂණ හවුල්කරුවන්"
  },
  "You": {
    "ar": "أنت",
    "fr": "Vous",
    "sw": "Wewe",
    "si": "ඔබ"
  },
  "We": {
    "ar": "نحن",
    "fr": "Nous",
    "sw": "Sisi",
    "si": "අපි"
  },
  "Your treatment journey": {
    "ar": "رحلة علاجك",
    "fr": "Votre parcours de soins",
    "sw": "Safari yako ya matibabu",
    "si": "ඔබේ ප්‍රතිකාර ගමන"
  },
  "Six stops from your first message to follow-up care. Pick a stop to see what happens.": {
    "ar": "ست مراحل من استفسارك إلى المتابعة. اختر مرحلة لمعرفة التفاصيل.",
    "fr": "Six étapes du premier contact au suivi. Sélectionnez une étape pour en savoir plus.",
    "sw": "Hatua sita kuanzia swali la kwanza hadi ufuatiliaji. Chagua hatua kuona maelezo.",
    "si": "මුල් විමසීමේ සිට පසු විපරම දක්වා පියවර හයකි. විස්තර සඳහා පියවරක් තෝරන්න."
  },
  "Previous stop": {
    "ar": "المرحلة السابقة",
    "fr": "Étape précédente",
    "sw": "Hatua iliyopita",
    "si": "පෙර පියවර"
  },
  "Next stop": {
    "ar": "المرحلة التالية",
    "fr": "Étape suivante",
    "sw": "Hatua inayofuata",
    "si": "ඊළඟ පියවර"
  },
  "Step": {
    "ar": "المرحلة",
    "fr": "Étape",
    "sw": "Hatua",
    "si": "පියවර"
  }
};
