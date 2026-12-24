import type {
  ArticleItem,
  FaqItem,
  GalleryItem,
  MilestoneItem,
  PostItem,
  SiteProfile,
  VideoItem,
} from '../types/portfolio';

export const IMAGE_ASSETS = {
  portrait:
    'https://res.cloudinary.com/ltd7gw9d/image/upload/v1798022103/Professional_Doctor_Portrait_Cutout.png',
  architecture: '/src/assets/images/gallery_architecture_1798023569308.jpg',
  workspace: '/src/assets/images/gallery_workspace_1798023569928.jpg',
  streetRain: '/src/assets/images/gallery_street_rain_1798023571104.jpg',
  videoStudio: '/src/assets/images/video_studio_reel_1798023569353.jpg',
  designCraft: '/src/assets/images/article_design_craft_1798023569802.jpg',
} as const;

export const DEFAULT_PROFILE: SiteProfile = {
  nameBn: 'ফাহিম শাহরিয়ার',
  nameEn: 'Fahim Shahriar',
  roleBn: 'ডেন্টাল স্টুডেন্ট · চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিট',
  roleEn: 'Dental Student · Chittagong Medical College Dental Unit',
  shortBioBn:
    'চট্টগ্রাম মেডিকেল কলেজের ডেন্টাল ইউনিটে অধ্যয়নরত একজন ডেন্টাল স্টুডেন্ট। মুখ ও দাঁতের স্বাস্থ্য সচেতনতা, ক্লিনিক্যাল শিক্ষা, ফটোগ্রাফি, ভিডিও এবং বাংলা ও ইংরেজিতে লেখালেখি আমার আগ্রহের কেন্দ্রবিন্দু।',
  shortBioEn:
    'A dental student at Chittagong Medical College Dental Unit. Passionate about oral health awareness, clinical learning, photography, video storytelling, and writing in Bangla and English.',
  fullBioBn:
    'আধুনিক দন্তচিকিৎসা শেখার পাশাপাশি সাধারণ মানুষের মধ্যে সহজ ভাষায় মুখ ও দাঁতের যত্ন সম্পর্কে সচেতনতা তৈরি করতে ভালোবাসি। এই ওয়েবসাইটে আমার নিয়মিত পোস্ট, গ্যালারি, ভিডিও এবং আর্টিকেল একসাথে সংরক্ষিত রয়েছে।',
  fullBioEn:
    'Alongside clinical training in modern dentistry, I enjoy simplifying oral health education for everyone. Here you can explore my latest updates, photography gallery, videos, and articles in both Bangla and English.',
  locationBn: 'চট্টগ্রাম, বাংলাদেশ',
  locationEn: 'Chattogram, Bangladesh',
  availabilityBn: 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিট',
  availabilityEn: 'CMC Dental Unit',
  email: 'x.fahim.shahriar@gmail.com',
  avatarUrl: IMAGE_ASSETS.portrait,
  facebookUrl: 'https://www.facebook.com/fahim.shahriar.cumilla/',
  instagramUrl: 'https://www.instagram.com/fahim.shahriar.bd/',
  linkedinUrl: 'https://www.linkedin.com/in/drfahimshahriar/',
  tiktokUrl: 'https://www.tiktok.com/@fahim.shahriar.bd',
  youtubeUrl: 'https://www.youtube.com/@fahim-shahriar-bd',
  xUrl: 'https://x.com/fahimshahriarbd',
  messengerUrl: 'https://m.me/fahim.shahriar.cumilla',
  whatsappUrl: 'https://wa.me/8801316831199',
  telegramUrl: 'https://t.me/fahimshahriarbd',
};

export const INITIAL_POSTS: PostItem[] = [
  {
    id: 'post-dental-1',
    category: 'dental',
    titleBn: 'প্রতিদিনের দাঁতের যত্নে সঠিক ব্রাশিং টেকনিকের গুরুত্ব',
    titleEn: 'Why Proper Brushing Technique Matters Every Day',
    contentBn:
      'শুধু দিনে দুইবার ব্রাশ করলেই হয় না—নরম ব্রিসল ব্রাশ দিয়ে মাড়ির লাইন বরাবর ৪৫ ডিগ্রি কোণে মৃদুভাবে ২ মিনিট ব্রাশ করা এবং ফ্লস ব্যবহার করা দাঁত ও মাড়িকে দীর্ঘদিন সুস্থ রাখে।',
    contentEn:
      'Brushing twice daily is only half the story. Using a soft-bristled toothbrush at a 45-degree angle along the gumline for two gentle minutes, paired with daily flossing, protects both teeth and gums long term.',
    dateLabelBn: '২০ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 20, 2026',
    likes: 54,
    published: true,
  },
  {
    id: 'post-dental-2',
    category: 'dental',
    titleBn: 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিটে ক্লিনিক্যাল অভিজ্ঞতা',
    titleEn: 'Clinical Reflections at CMC Dental Unit',
    contentBn:
      'ক্লিনিক্যাল ওয়ার্ডে রোগীদের সাথে কথা বলা, তাদের উদ্বেগ বোঝা এবং ধৈর্য ধরে মুখের স্বাস্থ্যবিধি ব্যাখ্যা করা একজন ভবিষ্যৎ দন্তচিকিৎসকের সবচেয়ে বড় শিক্ষা। প্রতিটি দিন নতুন কিছু শেখার সুযোগ এনে দেয়।',
    contentEn:
      'Listening carefully to patients in the clinical ward, understanding their concerns, and explaining preventive oral care with patience is the most rewarding part of studying at Chittagong Medical College Dental Unit.',
    dateLabelBn: '১৫ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 15, 2026',
    imageUrl: IMAGE_ASSETS.designCraft,
    likes: 78,
    published: true,
  },
  {
    id: 'post-personal-1',
    category: 'personal',
    titleBn: 'বৃষ্টির পর সন্ধ্যার শহর ও ফটোগ্রাফি',
    titleEn: 'Rainy Evening Streets & Photography Break',
    contentBn:
      'দীর্ঘ পড়াশোনা আর ক্লিনিক্যাল ডিউটির পর ক্যামেরা হাতে একটু হাঁটতে বের হলে মন হালকা হয়ে যায়। বৃষ্টির পর ভেজা রাস্তায় আলোর প্রতিফলন আমাকে সবসময় অনুপ্রাণিত করে।',
    contentEn:
      'After long hours of study and ward rotations, stepping out with a camera is my favorite way to recharge. Reflections of city lights on rain-washed streets always spark calm and focus.',
    dateLabelBn: '১০ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 10, 2026',
    imageUrl: IMAGE_ASSETS.streetRain,
    likes: 91,
    published: true,
  },
  {
    id: 'post-tech-1',
    category: 'tech',
    titleBn: 'ডিজিটাল নোট-টেকিং ও ডেন্টাল স্টাডি ওয়ার্কফ্লো',
    titleEn: 'Digital Note-Taking for Dental Studies',
    contentBn:
      'অ্যানাটমি, ওরাল প্যাথলজি ও ফিজিওলজির জটিল বিষয়গুলো গুছিয়ে রাখতে ডিজিটাল ফ্ল্যাশকার্ড, ডায়াগ্রাম এবং পরিচ্ছন্ন স্টাডি ডেস্ক আমার পড়াশোনার গতি অনেক বাড়িয়ে দিয়েছে।',
    contentEn:
      'Organizing anatomy, oral pathology, and physiology using structured digital flashcards, clean diagrams, and a minimal desk setup has transformed how I retain complex clinical concepts.',
    dateLabelBn: '০৪ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 4, 2026',
    imageUrl: IMAGE_ASSETS.workspace,
    likes: 43,
    published: true,
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    category: 'campus',
    titleBn: 'ইট ও কংক্রিটের শান্ত স্থাপত্য',
    titleEn: 'Warm Brick & Concrete Courtyard',
    locationBn: 'চট্টগ্রাম',
    locationEn: 'Chattogram',
    captionBn: 'পড়ন্ত বিকেলের নরম রোদে স্থাপত্যের আলো-ছায়া ও প্রশান্ত জলাধারের প্রতিচ্ছবি।',
    captionEn: 'Geometric afternoon shadows across modernist brick, concrete, and still water.',
    dateLabelBn: 'ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 2026',
    exif: '28mm · f/4.0 · ISO 100 · 1/500s',
    imageUrl: IMAGE_ASSETS.architecture,
    featured: true,
    published: true,
  },
  {
    id: 'gal-2',
    category: 'clinical',
    titleBn: 'স্টাডি ও ক্লিনিক্যাল নোট ডেস্ক',
    titleEn: 'Study & Clinical Notes Desk',
    locationBn: 'স্টুডেন্ট ডেস্ক',
    locationEn: 'Study Space',
    captionBn: 'সকালের জানালার আলোয় ডেন্টাল লেকচার নোট, রেফারেন্স বই এবং ডিজিটাল রিসার্চ প্রস্তুতি।',
    captionEn: 'Morning daylight illuminating lecture notes, reference sketches, and research work.',
    dateLabelBn: 'নভেম্বর ২০২৬',
    dateLabelEn: 'November 2026',
    exif: '35mm · f/2.0 · ISO 200 · 1/125s',
    imageUrl: IMAGE_ASSETS.workspace,
    published: true,
  },
  {
    id: 'gal-3',
    category: 'city',
    titleBn: 'বৃষ্টির পর নীল সন্ধ্যা',
    titleEn: 'Blue Hour After Rain',
    locationBn: 'চট্টগ্রাম শহর',
    locationEn: 'Chattogram City',
    captionBn: 'বর্ষার সন্ধ্যার পর ভেজা সড়কে নরম অ্যাম্বার আলো ও গভীর নীল আকাশের মেলবন্ধন।',
    captionEn: 'Soft amber streetlight reflections across wet asphalt just after monsoon rain.',
    dateLabelBn: 'ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 2026',
    exif: '23mm · f/2.0 · ISO 800 · 1/60s',
    imageUrl: IMAGE_ASSETS.streetRain,
    published: true,
  },
  {
    id: 'gal-4',
    category: 'design',
    titleBn: 'ডায়াগ্রাম ও স্কেচবুক স্টাডি',
    titleEn: 'Sketchbook & Diagram Study',
    locationBn: 'ড্রাফটিং টেবিল',
    locationEn: 'Drafting Table',
    captionBn: 'দাঁতের গঠন ও ক্লিনিক্যাল ডায়াগ্রাম পরিষ্কারভাবে বোঝার জন্য হাতে আঁকা খসড়া।',
    captionEn: 'Minimal geometric and structural wireframes drafted with pen and precision ruler.',
    dateLabelBn: 'অক্টোবর ২০২৬',
    dateLabelEn: 'October 2026',
    exif: '50mm · f/2.8 · ISO 160 · 1/200s',
    imageUrl: IMAGE_ASSETS.designCraft,
    published: true,
  },
  {
    id: 'gal-5',
    category: 'design',
    titleBn: 'সন্ধ্যার এডিটিং ও স্টাডি স্টুডিও',
    titleEn: 'Evening Editing & Study Studio',
    locationBn: 'ওয়ার্কস্টেশন',
    locationEn: 'Workstation',
    captionBn: 'ডেন্টাল এডুকেশন ভিডিও ও প্রেজেন্টেশন তৈরির রাতের কর্মপরিবেশ।',
    captionEn: 'Calm dusk studio lighting while assembling educational video slides and layouts.',
    dateLabelBn: 'সেপ্টেম্বর ২০২৬',
    dateLabelEn: 'September 2026',
    exif: '24mm · f/1.8 · ISO 640 · 1/80s',
    imageUrl: IMAGE_ASSETS.videoStudio,
    published: true,
  },
  {
    id: 'gal-6',
    category: 'campus',
    titleBn: 'মনোলিথ আলোর অধ্যয়ন',
    titleEn: 'Monolith Light Study',
    locationBn: 'ভিজ্যুয়াল আর্কাইভ',
    locationEn: 'Visual Archive',
    captionBn: 'শান্ত নীল ও স্লেট রঙের সমন্বয়ে তৈরি ডিজিটাল ভিজ্যুয়াল এক্সপেরিমেন্ট।',
    captionEn: 'A minimal visual study balancing cobalt and slate tones.',
    dateLabelBn: 'আগস্ট ২০২৬',
    dateLabelEn: 'August 2026',
    exif: 'Digital Study · Edition 04',
    artworkVariant: 'monolith',
    published: true,
  },
];

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'vid-1',
    category: 'dental',
    titleBn: 'দাঁতের ক্ষয় ও মাড়ির রোগ প্রতিরোধের সহজ উপায়',
    titleEn: 'Simple Habits to Prevent Tooth Decay & Gum Disease',
    descriptionBn:
      'দৈনন্দিন জীবনে কোন ছোট ছোট অভ্যাসের মাধ্যমে দাঁতের ক্যাভিটি, সেনসিটিভিটি ও মাড়ি থেকে রক্ত পড়া প্রতিরোধ করা সম্ভব তার সহজ ব্যাখ্যা।',
    descriptionEn:
      'A practical guide covering daily habits to prevent cavities, tooth sensitivity, and bleeding gums effectively.',
    duration: '10:24',
    dateLabelBn: '১৮ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 18, 2026',
    viewsLabelBn: '১৫.২ হাজার বার দেখা হয়েছে',
    viewsLabelEn: '15.2K views',
    thumbnailUrl: IMAGE_ASSETS.videoStudio,
    published: true,
  },
  {
    id: 'vid-2',
    category: 'vlog',
    titleBn: 'ডেন্টাল স্টুডেন্টের একটি দিন — স্টাডি ও ক্লিনিক্যাল রুটিন',
    titleEn: 'A Day in the Life of a Dental Student at CMC',
    descriptionBn:
      'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিটের ক্লাস, ক্লিনিক্যাল প্র্যাকটিস এবং বিকেলের ব্যক্তিগত পড়াশোনার সময়সূচি।',
    descriptionEn:
      'A calm walkthrough of classes, clinical sessions, note-taking, and evening study routines at CMC Dental Unit.',
    duration: '08:46',
    dateLabelBn: '০৬ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 6, 2026',
    viewsLabelBn: '৯.৮ হাজার বার দেখা হয়েছে',
    viewsLabelEn: '9.8K views',
    thumbnailUrl: IMAGE_ASSETS.workspace,
    published: true,
  },
  {
    id: 'vid-3',
    category: 'tutorial',
    titleBn: 'মেডিকেল ও ডেন্টাল পরীক্ষার জন্য কার্যকর নোট তৈরির কৌশল',
    titleEn: 'How to Take Effective Notes for Dental & Medical Exams',
    descriptionBn:
      'বড় সিলেবাস সহজে মনে রাখার জন্য ভিজ্যুয়াল ডায়াগ্রাম, স্পেসড রিপিটিশন ও সংক্ষিপ্ত সামারি তৈরির বাস্তব পদ্ধতি।',
    descriptionEn:
      'Practical techniques using visual diagrams, active recall, and spaced repetition to master heavy medical syllabi.',
    duration: '12:15',
    dateLabelBn: '২২ নভেম্বর ২০২৬',
    dateLabelEn: 'November 22, 2026',
    viewsLabelBn: '৭.৪ হাজার বার দেখা হয়েছে',
    viewsLabelEn: '7.4K views',
    thumbnailUrl: IMAGE_ASSETS.designCraft,
    published: true,
  },
];

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'art-1',
    category: 'dentistry',
    titleBn: 'সুস্থ হাসির জন্য মুখের দৈনন্দিন যত্ন: ডেন্টাল স্টুডেন্টের গাইড',
    titleEn: 'Daily Oral Hygiene Guide: A Dental Student’s Perspective',
    subtitleBn: 'দাঁত ও মাড়িকে দীর্ঘদিন সুস্থ রাখতে বিজ্ঞানসম্মত কিন্তু সহজ কিছু নিয়ম।',
    subtitleEn: 'Evidence-based yet simple daily habits to keep your teeth and gums healthy for life.',
    bodyBn:
      'মুখের স্বাস্থ্য আমাদের সামগ্রিক শারীরিক সুস্থতার একটি অপরিহার্য অংশ। অনেকেই মনে করেন কেবল দাঁতে ব্যথা হলেই দন্তচিকিৎসকের কাছে যাওয়া প্রয়োজন, অথচ নিয়মিত প্রতিরোধমূলক যত্ন নিলে বেশিরভাগ জটিলতা শুরুতেই এড়ানো যায়।\n\nদিনে দুইবার ফ্লোরাইডযুক্ত টুথপেস্ট দিয়ে কমপক্ষে দুই মিনিট নরম ব্রাশ ব্যবহার করে দাঁত পরিষ্কার করা জরুরি। ব্রাশ করার সময় জোরে ঘষাঘষি না করে ছোট বৃত্তাকার গতিতে মাড়ির লাইন ও দাঁতের প্রতিটি পৃষ্ঠ পরিষ্কার করা উচিত।\n\nদুই দাঁতের মাঝখানের খাবার ও প্লাক সাধারণ ব্রাশ দিয়ে পুরোপুরি পরিষ্কার হয় না। তাই প্রতিদিন রাতে একবার ডেন্টাল ফ্লস বা ইন্টারডেন্টাল ব্রাশ ব্যবহার করা মাড়ির রোগ প্রতিরোধে দারুণ কার্যকর।\n\nসবশেষে, মিষ্টি ও কোমল পানীয় গ্রহণের পর পরিষ্কার পানি দিয়ে কুলি করুন এবং প্রতি ছয় মাস অন্তর একজন রেজিস্টার্ড ডেন্টাল সার্জনের মাধ্যমে চেকআপ করান।',
    bodyEn:
      'Oral health is an essential foundation of overall wellbeing. Many people only schedule a dental visit once pain starts, yet preventive everyday care eliminates most complications long before they become urgent.\n\nBrush twice daily for at least two full minutes using fluoride toothpaste and a soft-bristled brush. Instead of scrubbing aggressively, tilt the bristles gently toward the gumline using short, controlled strokes.\n\nA toothbrush alone cannot reach tight spaces between teeth. Using dental floss or interdental brushes once before bed significantly reduces plaque buildup and helps prevent gum inflammation.\n\nFinally, rinse with plain water after sugary snacks or drinks and visit a registered dental surgeon every six months for a routine checkup and scaling.',
    takeawaysBn:
      'নরম ব্রিসল ব্রাশ ও ফ্লোরাইড টুথপেস্ট দিয়ে দিনে ২ বার ২ মিনিট ব্রাশ করুন।\nপ্রতিদিন রাতে ডেন্টাল ফ্লস ব্যবহারের অভ্যাস গড়ে তুলুন।\nপ্রতি ৬ মাস পরপর নিয়মিত ডেন্টাল চেকআপ করান।',
    takeawaysEn:
      'Brush gently for 2 minutes twice daily with fluoride toothpaste.\nFloss once every night to protect interdental spaces.\nSchedule routine dental checkups every six months.',
    dateLabelBn: '১৯ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 19, 2026',
    readMinutes: 5,
    coverUrl: IMAGE_ASSETS.designCraft,
    published: true,
  },
  {
    id: 'art-2',
    category: 'health',
    titleBn: 'দাঁত শিরশির করার কারণ ও করণীয়',
    titleEn: 'Tooth Sensitivity: Common Causes and What to Do',
    subtitleBn: 'ঠান্ডা বা গরম খাবার খেলে দাঁতে ঝিলিক দিয়ে উঠলে কেন হয় এবং কীভাবে সমাধান করবেন।',
    subtitleEn: 'Why cold or hot drinks trigger sharp discomfort and practical steps to find relief.',
    bodyBn:
      'ঠান্ডা পানি, আইসক্রিম বা গরম চা খাওয়ার সময় হঠাৎ দাঁতে ঝিলিক দিয়ে ব্যথা হওয়াকে ডেন্টিন হাইপারসেনসিটিভিটি বা দাঁত শিরশির করা বলা হয়। দাঁতের উপরের সুরক্ষামূলক স্তর এনামেল ক্ষয় হলে বা মাড়ি নিচে নেমে গেলে ভেতরের সংবেদনশীল স্তর উন্মুক্ত হয়ে পড়ে।\n\nঅতিরিক্ত জোরে ব্রাশ করা, শক্ত ব্রিসল ব্যবহার, অতিরিক্ত অ্যাসিডিক খাবার বা রাতের বেলা দাঁত কিড়মিড় করা (bruxism) এর প্রধান কারণ হতে পারে।\n\nপ্রাথমিক অবস্থায় ডিসেনসিটাইজিং টুথপেস্ট ব্যবহার ও সঠিক ব্রাশিং কৌশল মেনে চললে আরাম পাওয়া যায়। তবে ব্যথা দীর্ঘস্থায়ী হলে অবশ্যই একজন দন্তচিকিৎসকের পরামর্শ নেওয়া উচিত, কারণ অনেক সময় ক্ষয় (caries) বা ফাটলও এর কারণ হতে পারে।',
    bodyEn:
      'A sudden sharp twinge when sipping cold water or hot tea is known as dentin hypersensitivity. It occurs when protective enamel wears thin or gums recede, exposing microscopic tubules beneath the surface.\n\nBrushing too hard, using hard-bristled brushes, frequent acidic drinks, or nighttime teeth grinding (bruxism) are among the most common triggers.\n\nSwitching to a gentle brushing technique and a desensitizing toothpaste often eases mild sensitivity. If discomfort persists, consult a dentist to rule out hidden cavities, worn restorations, or tiny enamel cracks.',
    takeawaysBn:
      'শক্ত ব্রাশের বদলে নরম ব্রিসল ব্রাশ ব্যবহার করুন।\nডিসেনসিটাইজিং টুথপেস্ট নিয়মিত কয়েক সপ্তাহ ব্যবহার করলে উপকার মেলে।\nস্থায়ী ব্যথা থাকলে দ্রুত ক্লিনিক্যাল পরীক্ষা করান।',
    takeawaysEn:
      'Switch from hard to soft-bristled toothbrushes immediately.\nUse desensitizing toothpaste consistently for several weeks.\nSeek clinical evaluation if sensitivity persists or worsens.',
    dateLabelBn: '১১ ডিসেম্বর ২০২৬',
    dateLabelEn: 'December 11, 2026',
    readMinutes: 4,
    coverUrl: IMAGE_ASSETS.workspace,
    published: true,
  },
  {
    id: 'art-3',
    category: 'thoughts',
    titleBn: 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিটে শেখার অভিজ্ঞতা',
    titleEn: 'Learning Empathy & Craft at CMC Dental Unit',
    subtitleBn: 'বইয়ের তত্ত্ব থেকে রোগীর হাসি—ডেন্টাল শিক্ষার মানবিক দিক।',
    subtitleEn: 'From textbook anatomy to restoring a patient’s smile—the human side of dentistry.',
    bodyBn:
      'ডেন্টাল পড়াশোনা কেবল দাঁতের অ্যানাটমি আর ইনস্ট্রুমেন্টের নাম মুখস্থ করার বিষয় নয়। এটি একই সাথে বিজ্ঞান, সূক্ষ্ম শিল্প এবং মানুষের প্রতি সহমর্মিতার এক সুন্দর সমন্বয়।\n\nচট্টগ্রাম মেডিকেল কলেজের ডেন্টাল ইউনিটে প্রতিটি লেকচার, ল্যাব প্র্যাকটিস এবং ওয়ার্ড সেশন আমাকে শিখিয়েছে কীভাবে ধৈর্য ধরে রোগীর কথা শুনতে হয় এবং সহজ ভাষায় চিকিৎসার ধাপগুলো বোঝাতে হয়।\n\nএকজন শিক্ষার্থীর সবচেয়ে বড় অর্জন হলো প্রতিদিন নিজেকে একটু একটু করে উন্নত করা এবং মানুষের মুখে সুস্থ ও আত্মবিশ্বাসী হাসি ফিরিয়ে আনার প্রস্তুতি নেওয়া।',
    bodyEn:
      'Dentistry is far more than memorizing tooth anatomy and instrument names. It sits at the intersection of clinical science, delicate craftsmanship, and genuine human empathy.\n\nAt Chittagong Medical College Dental Unit, every lecture, pre-clinical lab, and ward session teaches patience, attentive listening, and clear communication with patients.\n\nThe greatest reward is growing a little wiser each day while preparing to restore healthy, confident smiles.',
    takeawaysBn:
      'রোগীর সাথে সহমর্মিতাপূর্ণ যোগাযোগ ভালো চিকিৎসার অর্ধেক কাজ।\nনিয়মিত চর্চা ও ধৈর্য ক্লিনিক্যাল দক্ষতার মূল ভিত্তি।',
    takeawaysEn:
      'Empathetic communication is half of effective patient care.\nConsistent hands-on practice builds lasting clinical confidence.',
    dateLabelBn: '২৮ নভেম্বর ২০২৬',
    dateLabelEn: 'November 28, 2026',
    readMinutes: 4,
    coverUrl: IMAGE_ASSETS.architecture,
    published: true,
  },
];

export const INITIAL_MILESTONES: MilestoneItem[] = [
  {
    id: 'ms-bds-cmc',
    category: 'education',
    periodBn: 'বর্তমান',
    periodEn: 'Present',
    titleBn: 'ব্যাচেলর অব ডেন্টাল সার্জারি (BDS)',
    titleEn: 'Bachelor of Dental Surgery (BDS)',
    institutionBn: 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিট',
    institutionEn: 'Chittagong Medical College Dental Unit',
    descriptionBn:
      'মৌলিক চিকিৎসা বিজ্ঞান, ওরাল অ্যানাটমি, প্যাথলজি এবং আধুনিক ক্লিনিক্যাল ডেন্টিস্ট্রির ওপর নিবিড় একাডেমিক ও ব্যবহারিক প্রশিক্ষণ গ্রহণ করছি।',
    descriptionEn:
      'Pursuing undergraduate training in dental surgery with focus on oral anatomy, pathology, preventive care, and patient-centered clinical skills.',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'ms-clinical-ward',
    category: 'clinical',
    periodBn: 'ক্লিনিক্যাল রোটেশন',
    periodEn: 'Clinical Rotations',
    titleBn: 'ওয়ার্ড ও রোগী কাউন্সেলিং অভিজ্ঞতা',
    titleEn: 'Ward Observation & Patient Counseling',
    institutionBn: 'চমেক হাসপাতাল ডেন্টাল বিভাগ',
    institutionEn: 'CMC Hospital Dental Department',
    descriptionBn:
      'দাঁতের ক্ষয়, মাড়ির রোগ, স্কেলিং এবং মৌলিক মুখের স্বাস্থ্যবিধি বিষয়ে রোগীদের সাথে সহজ বাংলায় আলোচনা ও ক্লিনিক্যাল পর্যবেক্ষণ।',
    descriptionEn:
      'Hands-on ward rotations guiding patients through preventive brushing technique, cavity awareness, gum care, and routine dental hygiene.',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'ms-oral-awareness',
    category: 'community',
    periodBn: 'সচেতনতামূলক উদ্যোগ',
    periodEn: 'Community Initiative',
    titleBn: 'ডিজিটাল ওয়ার্ল্ডে মুখের স্বাস্থ্য সচেতনতা',
    titleEn: 'Digital Oral Health Awareness',
    institutionBn: 'বাংলা ও ইংরেজি আর্টিকেল ও ভিডিও',
    institutionEn: 'Bilingual Articles & Short Explainers',
    descriptionBn:
      'সাধারণ মানুষের দৈনন্দিন দাঁতের যত্নের ভুল ধারণা দূর করতে সহজ ও নির্ভরযোগ্য বাংলা ও ইংরেজি গাইড, পোস্ট ও ভিডিও তৈরি।',
    descriptionEn:
      'Creating accessible Bangla and English guides, practical tips, and visual explainers to help people build lifelong oral care habits.',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'ms-visual-storytelling',
    category: 'achievement',
    periodBn: 'সৃজনশীল চর্চা',
    periodEn: 'Creative Focus',
    titleBn: 'ডেন্টাল স্টাডি নোট ও ভিজ্যুয়াল ডকুমেন্টেশন',
    titleEn: 'Structured Study Notes & Photography',
    institutionBn: 'ব্যক্তিগত আর্কাইভ',
    institutionEn: 'Personal Archive',
    descriptionBn:
      'জটিল মেডিকেল বিষয়গুলো সহজ ডায়াগ্রামে সাজানো এবং ক্যাম্পাস ও শহরের শান্ত মুহূর্তগুলো ফটোগ্রাফির মাধ্যমে সংরক্ষণ করা।',
    descriptionEn:
      'Designing clean digital study workflows alongside documentary photography of campus architecture and everyday moments in Chattogram.',
    sortOrder: 4,
    published: true,
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-brushing',
    questionBn: 'দিনে কতবার এবং কীভাবে দাঁত ব্রাশ করা উচিত?',
    questionEn: 'How often and how should I brush my teeth?',
    answerBn:
      'প্রতিদিন সকাল ও রাতে ঘুমানোর আগে ফ্লোরাইডযুক্ত টুথপেস্ট ও নরম ব্রিসল ব্রাশ দিয়ে কমপক্ষে ২ মিনিট ব্রাশ করা উচিত। ব্রাশটি মাড়ির লাইন বরাবর ৪৫ ডিগ্রি কোণে রেখে মৃদু বৃত্তাকার গতিতে ঘষুন, অতিরিক্ত জোর দেবেন না।',
    answerEn:
      'Brush twice a day—morning and before bed—for at least two minutes using fluoride toothpaste and a soft-bristled brush. Tilt the bristles at a 45-degree angle toward the gumline using gentle circular motions instead of hard scrubbing.',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'faq-sensitivity',
    questionBn: 'ঠান্ডা বা গরম খাবার খেলে দাঁত শিরশির করে কেন?',
    questionEn: 'What causes sudden tooth sensitivity to cold or hot drinks?',
    answerBn:
      'দাঁতের উপরের সুরক্ষামূলক এনামেল ক্ষয় হলে বা মাড়ি কিছুটা নিচে নেমে গেলে ভেতরের সংবেদনশীল ডেন্টিন স্তর উন্মুক্ত হয়ে পড়ে। জোরে ব্রাশ করা, শক্ত ব্রিসল বা অ্যাসিডিক পানীয় এর সাধারণ কারণ। সমস্যা দীর্ঘস্থায়ী হলে অবশ্যই একজন ডেন্টাল সার্জনকে দেখানো জরুরি।',
    answerEn:
      'Tooth sensitivity happens when protective enamel wears thin or gums recede, exposing the dentin layer underneath. Aggressive brushing, hard bristles, or frequent acidic drinks are common triggers. Persistent discomfort should be evaluated by a dental surgeon.',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'faq-floss',
    questionBn: 'শুধু ব্রাশ করলেই কি যথেষ্ট, নাকি ফ্লস করাও জরুরি?',
    questionEn: 'Is brushing alone enough, or do I really need to floss?',
    answerBn:
      'সাধারণ ব্রাশ দুই দাঁতের মাঝখানের সরু ফাঁকা জায়গায় পৌঁছাতে পারে না। প্রতিদিন রাতে একবার ডেন্টাল ফ্লস বা ইন্টারডেন্টাল ব্রাশ ব্যবহার করলে জমে থাকা খাবার ও প্লাক পরিষ্কার হয় এবং মাড়ির প্রদাহ ও ক্যাভিটি অনেকটাই প্রতিরোধ করা যায়।',
    answerEn:
      'A toothbrush cannot reach tight spaces between teeth. Using dental floss or an interdental brush once every night removes trapped plaque and food debris, significantly lowering the risk of gum bleeding and interdental cavities.',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'faq-checkup',
    questionBn: 'কতদিন পরপর ডেন্টাল চেকআপ ও স্কেলিং করানো ভালো?',
    questionEn: 'How often should I schedule a dental checkup and scaling?',
    answerBn:
      'দাঁতে কোনো ব্যথা না থাকলেও প্রতি ৬ মাস পরপর একজন রেজিস্টার্ড ডেন্টাল সার্জনের মাধ্যমে নিয়মিত পরীক্ষা করানো উচিত। প্রয়োজন হলে স্কেলিং করে পাথর (ক্যালকুলাস) পরিষ্কার করালে মাড়ি ও দাঁত দীর্ঘদিন সুস্থ থাকে।',
    answerEn:
      'Even without pain, visit a registered dental surgeon every six months for a preventive exam. Professional scaling when advised removes hardened calculus that brushing cannot clear, keeping gums healthy over the long term.',
    sortOrder: 4,
    published: true,
  },
  {
    id: 'faq-contact',
    questionBn: 'আপনার সাথে সরাসরি যোগাযোগ বা সহযোগিতার জন্য কীভাবে মেসেজ পাঠাব?',
    questionEn: 'How can I reach you for questions or collaborations?',
    answerBn:
      'ওয়েবসাইটের নিচের যোগাযোগ ফর্মের মাধ্যমে বার্তা পাঠাতে পারেন অথবা একই সেকশনে থাকা WhatsApp, Telegram ও Messenger আইকনে ক্লিক করে সরাসরি যোগাযোগ করতে পারেন। সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়ার চেষ্টা করি।',
    answerEn:
      'You can send a message through the contact form below, or tap the WhatsApp, Telegram, or Messenger icons in the Contact section for a direct chat. I typically respond within 24 hours.',
    sortOrder: 5,
    published: true,
  },
];
