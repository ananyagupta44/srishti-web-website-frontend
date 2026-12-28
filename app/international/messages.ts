import { navigationCopy } from "./navigationCopy";
import { travelCopy } from "./travelCopy";
import { enquiryCopy } from "./enquiryCopy";
import { careCopy } from "./careCopy";

export const messages: Record<string, Record<"ar" | "fr" | "sw" | "si", string>> = {
  ...careCopy,
  ...navigationCopy,
  ...travelCopy,
  ...enquiryCopy,
  "Featured departments": {
    "ar": "أقسام مختارة",
    "fr": "Départements à la une",
    "sw": "Idara teule",
    "si": "විශේෂිත අංශ"
  },
  "View details": {
    "ar": "عرض التفاصيل",
    "fr": "Voir les détails",
    "sw": "Angalia maelezo",
    "si": "විස්තර බලන්න"
  },
  "Preparing for discharge": {
    "ar": "الاستعداد لمغادرة المستشفى",
    "fr": "Préparer votre sortie",
    "sw": "Kujiandaa kuondoka hospitalini",
    "si": "රෝහලෙන් පිටවීමට සූදානම් වීම"
  },
  "Before leaving the hospital, review your reports and next steps with your care team.": {
    "ar": "قبل مغادرة المستشفى، راجع تقاريرك وخطواتك القادمة مع فريق الرعاية.",
    "fr": "Avant de quitter l’hôpital, faites le point avec votre équipe sur vos comptes rendus et les prochaines étapes.",
    "sw": "Kabla ya kuondoka hospitalini, pitia ripoti zako na hatua zinazofuata na timu yako.",
    "si": "රෝහලෙන් පිටවීමට පෙර ඔබේ වාර්තා සහ ඉදිරි පියවර ගැන සත්කාර කණ්ඩායම සමඟ සාකච්ඡා කරන්න."
  },
  "Ask about your return trip and follow-up date.": {
    "ar": "اسأل عن رحلة العودة وموعد المتابعة.",
    "fr": "Renseignez-vous sur votre retour et la date du suivi.",
    "sw": "Uliza kuhusu safari ya kurudi na tarehe ya ufuatiliaji.",
    "si": "ආපසු ගමන සහ පසු විපරම් දිනය ගැන විමසන්න."
  },
  "Explain the discharge plan and answer your questions.": {
    "ar": "نشرح خطة الخروج ونجيب عن أسئلتك.",
    "fr": "Nous expliquons le plan de sortie et répondons à vos questions.",
    "sw": "Tunaeleza mpango wa kuondoka na kujibu maswali yako.",
    "si": "පිටවීමේ සැලැස්ම පැහැදිලි කර ඔබේ ප්‍රශ්නවලට පිළිතුරු දෙමු."
  },
  "Preview · Fictional stories": {
    "ar": "معاينة · قصص خيالية",
    "fr": "Aperçu · Récits fictifs",
    "sw": "Onyesho · Hadithi za kubuni",
    "si": "පෙරදසුන · මනඃකල්පිත කතා"
  },
  "Watch story": {
    "ar": "شاهد القصة",
    "fr": "Voir le témoignage",
    "sw": "Tazama simulizi",
    "si": "කතාව නරඹන්න"
  },
  "Next story": {
    "ar": "القصة التالية",
    "fr": "Témoignage suivant",
    "sw": "Hadithi inayofuata",
    "si": "ඊළඟ කතාව"
  },
  "Previous story": {
    "ar": "القصة السابقة",
    "fr": "Témoignage précédent",
    "sw": "Hadithi iliyotangulia",
    "si": "පෙර කතාව"
  },
  "All patient stories": {
    "ar": "جميع قصص المرضى",
    "fr": "Tous les témoignages",
    "sw": "Hadithi zote za wagonjwa",
    "si": "සියලු රෝගී කතා"
  },
  "Patient stories are coming soon.": {
    "ar": "قصص المرضى قريبًا.",
    "fr": "Les témoignages seront bientôt disponibles.",
    "sw": "Hadithi za wagonjwa zitapatikana hivi karibuni.",
    "si": "රෝගී කතා ළඟදීම පළ කෙරේ."
  },
  "The team explained every step. I never felt alone.": {
    "ar": "شرح الفريق كل خطوة. لم أشعر بالوحدة قط.",
    "fr": "L’équipe m’a expliqué chaque étape. Je ne me suis jamais sentie seule.",
    "sw": "Timu ilieleza kila hatua. Sikuhisi upweke kamwe.",
    "si": "කණ්ඩායම සෑම පියවරක්ම පැහැදිලි කළා. මට කිසි විටෙක තනිකමක් දැනුණේ නැහැ."
  },
  "From the first visit to follow-up, everything was clear.": {
    "ar": "كان كل شيء واضحًا منذ الزيارة الأولى وحتى المتابعة.",
    "fr": "Tout était clair, de la première visite au suivi.",
    "sw": "Kila kitu kilikuwa wazi kuanzia ziara ya kwanza hadi ufuatiliaji.",
    "si": "පළමු හමුවේ සිට පසු විපරම දක්වා සියල්ල පැහැදිලි වුණා."
  },
  "Caring doctors and nurses made the day special.": {
    "ar": "جعل الأطباء والممرضون هذا اليوم مميزًا بعنايتهم.",
    "fr": "L’attention des médecins et des infirmières a rendu cette journée spéciale.",
    "sw": "Madaktari na wauguzi walinijali na kuifanya siku hiyo kuwa ya pekee.",
    "si": "වෛද්‍යවරුන්ගේ සහ හෙද කාර්ය මණ්ඩලයේ සැලකිල්ල නිසා එදා විශේෂ දවසක් වුණා."
  },
  "My coordinator answered every question before I even landed.": {
    "ar": "أجاب منسقي عن كل سؤال قبل وصولي.",
    "fr": "Mon coordinateur a répondu à toutes mes questions avant même mon arrivée.",
    "sw": "Mratibu wangu alijibu kila swali hata kabla sijatua.",
    "si": "මම ගොඩබසින්නත් කලින් මගේ සම්බන්ධීකාරකවරයා සියලු ප්‍රශ්නවලට පිළිතුරු දුන්නා."
  },
  "They were ready the moment we arrived.": {
    "ar": "كانوا مستعدين فور وصولنا.",
    "fr": "Ils étaient prêts dès notre arrivée.",
    "sw": "Walikuwa tayari tulipofika.",
    "si": "අපි එන විටම ඔවුන් සූදානම් වී සිටියා."
  },
  "Cardiology": {
    "ar": "أمراض القلب",
    "fr": "Cardiologie",
    "sw": "Magonjwa ya moyo",
    "si": "හෘද රෝග"
  },
  "Gynaecology": {
    "ar": "أمراض النساء",
    "fr": "Gynécologie",
    "sw": "Magonjwa ya wanawake",
    "si": "නාරිවේදය"
  },
  "International patients": {
    "ar": "المرضى الدوليون",
    "fr": "Patients internationaux",
    "sw": "Wagonjwa wa kimataifa",
    "si": "විදේශීය රෝගීන්"
  },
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
