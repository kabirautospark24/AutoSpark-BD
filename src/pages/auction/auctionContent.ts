import type { Language } from '../../types';

export type AuctionFeature = { title: string; body: string };
export type AuctionStep = { title: string; body: string };
export type AuctionFaq = { question: string; answer: string };

export type AuctionCopy = {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchCta: string;
    searching: string;
    helper: string;
    samplesLabel: string;
    samples: string[];
    trust: { title: string; body: string }[];
  };
  results: {
    foundEyebrow: string;
    sandboxNote: string;
    liveNote: string;
    summaryTitle: string;
    labels: {
      chassis: string;
      vehicle: string;
      year: string;
      grade: string;
      mileage: string;
      auction: string;
      lot: string;
      date: string;
      color: string;
      engine: string;
      transmission: string;
      body: string;
    };
    lockedTitle: string;
    lockedBody: string;
    lockedRows: string[];
    unlockCta: string;
    openCta: string;
    paidBadge: string;
    askSpecialist: string;
    priceLabel: string;
    reportRefLabel: string;
    notFoundTitle: string;
    notFoundBody: string;
    notFoundCta: string;
    invalidTitle: string;
    invalidBody: string;
    unavailableTitle: string;
    unavailableBody: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
    manualCheck: string;
    resultsRegion: string;
    decoder: {
      eyebrow: string;
      vinBadge: string;
      jdmBadge: string;
      labels: {
        make: string;
        model: string;
        year: string;
        years: string;
        chassisCode: string;
        serial: string;
        series: string;
        trim: string;
        generation: string;
        body: string;
        doors: string;
        engine: string;
        fuel: string;
        transmission: string;
        drive: string;
        plant: string;
        wmi: string;
        wmiCountry: string;
        cylinders: string;
        horsepower: string;
      };
      caveat: string;
      attributionPrefix: string;
      attributionLink: string;
      noAuctionTitle: string;
      noAuctionBody: string;
      unavailableBody: string;
    };
  };
  features: {
    eyebrow: string;
    title: string;
    body: string;
    items: AuctionFeature[];
  };
  how: {
    eyebrow: string;
    title: string;
    body: string;
    steps: AuctionStep[];
  };
  sample: {
    eyebrow: string;
    title: string;
    body: string;
    demoLabel: string;
    gradeLabel: string;
    damageLabel: string;
    rows: { label: string; value: string }[];
    damageCodes: string[];
    note: string;
    disclaimer: string;
  };
  coverage: {
    eyebrow: string;
    title: string;
    body: string;
    makesLabel: string;
    housesLabel: string;
    makes: string[];
    houses: string[];
    note: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    body: string;
    priceSuffix: string;
    includes: string[];
    cta: string;
    paymentNote: string;
    refundNote: string;
    deliveryNote: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: AuctionFaq[];
  };
  cta: {
    title: string;
    body: string;
    button: string;
    secondary: string;
  };
};

const en: AuctionCopy = {
  hero: {
    eyebrow: 'Japanese auction intelligence',
    title: 'Know the sheet before you bid.',
    subtitle:
      'Search any Japanese chassis number and get a translated auction sheet report — grade, damage codes, mileage and inspector notes — before you commit to a car.',
    searchLabel: 'Chassis number or VIN',
    searchPlaceholder: 'e.g. ZVW30-1234567 or JTDKARFU2J3060748',
    searchCta: 'Decode & verify',
    searching: 'Decoding vehicle and searching auction records',
    helper:
      'Enter a Japanese chassis number or a 17-character VIN. We decode the vehicle identity, then check for a Japanese auction record.',
    samplesLabel: 'Try a sample',
    samples: ['ZVW30-1234567', 'GP5-1234567', 'NKE165-1234567'],
    trust: [
      {
        title: 'Grade translated',
        body: 'Overall, exterior and interior grades explained in plain language.',
      },
      { title: 'Damage decoded', body: 'Panel codes mapped to the exact area of the car.' },
      { title: 'Delivered in minutes', body: 'A shareable report as soon as payment is verified.' },
    ],
  },
  results: {
    foundEyebrow: 'Record found',
    sandboxNote:
      'Preview data: JP Sheet Business credentials are not configured on this environment, so this report uses representative demo data.',
    liveNote:
      'Live JP Sheet Business record. Confirm the chassis number matches your listing before paying.',
    summaryTitle: 'Vehicle at auction',
    labels: {
      chassis: 'Chassis',
      vehicle: 'Make / model',
      year: 'Year',
      grade: 'Auction grade',
      mileage: 'Mileage',
      auction: 'Auction house',
      lot: 'Lot',
      date: 'Auction date',
      color: 'Colour',
      engine: 'Engine',
      transmission: 'Transmission',
      body: 'Body',
    },
    lockedTitle: 'The full sheet is locked',
    lockedBody:
      'The report contains the translated inspector notes, damage map, equipment list and odometer verification. Unlock it once and keep the link.',
    lockedRows: [
      'Panel-by-panel damage and repair notes',
      'Inspector comments translated from Japanese',
      'Odometer and auction-day mileage check',
      'Factory equipment recorded on the sheet',
    ],
    unlockCta: 'Unlock full report',
    openCta: 'Open unlocked report',
    paidBadge: 'Unlocked',
    askSpecialist: 'Ask a specialist',
    priceLabel: 'One-time report price',
    reportRefLabel: 'Report reference',
    notFoundTitle: 'No auction record for this chassis',
    notFoundBody:
      'The provider did not return a sheet for this number. Check the chassis against the auction listing, or ask our team to run a manual check.',
    notFoundCta: 'Try another chassis',
    invalidTitle: 'That chassis number is not valid',
    invalidBody:
      'Use the full chassis number, 4–25 characters, letters and numbers only. Hyphens are allowed but not required.',
    unavailableTitle: 'Auction records are temporarily unavailable',
    unavailableBody:
      'The provider did not respond in time. Your search was not charged. Please retry in a moment or ask our team for a manual check.',
    errorTitle: 'The search could not be completed',
    errorBody:
      'Something went wrong while contacting the auction provider. No payment has been taken. Please retry.',
    retry: 'Retry search',
    manualCheck: 'Request a manual check',
    resultsRegion: 'Auction verification result',
    decoder: {
      eyebrow: 'Vehicle identity decoded',
      vinBadge: '17-character VIN',
      jdmBadge: 'Japanese chassis code',
      labels: {
        make: 'Make',
        model: 'Model',
        year: 'Year',
        years: 'Years',
        chassisCode: 'Chassis code',
        serial: 'Serial',
        series: 'Series',
        trim: 'Trim',
        generation: 'Generation',
        body: 'Body',
        doors: 'Doors',
        engine: 'Engine',
        fuel: 'Fuel',
        transmission: 'Transmission',
        drive: 'Drive',
        plant: 'Plant',
        wmi: 'WMI',
        wmiCountry: 'WMI country',
        cylinders: 'Cylinders',
        horsepower: 'Horsepower',
      },
      caveat:
        'A decoder identifies the vehicle model and factory specification, not this specific car’s accident, mileage or auction history.',
      attributionPrefix: 'Decoded by',
      attributionLink: 'JP Sheet Decoder',
      noAuctionTitle: 'Vehicle decoded — no Japanese auction record found',
      noAuctionBody:
        'We decoded the vehicle identity, but the auction provider returned no Japanese auction record for this chassis. Check the number against the listing, or ask our team to run a manual search.',
      unavailableBody:
        'We decoded the vehicle identity, but auction records are temporarily unavailable. Your search was not charged. Retry in a moment or request a manual check.',
    },
  },
  features: {
    eyebrow: 'What the report contains',
    title: 'A sheet you can actually read.',
    body: 'Japanese auction sheets are dense, handwritten and full of codes. We translate the sheet and explain what each grade and damage mark means for the car you are considering.',
    items: [
      {
        title: 'Overall auction grade',
        body: 'The headline grade plus the exterior and interior grades, with a plain-language explanation of what they mean.',
      },
      {
        title: 'Damage and repair map',
        body: 'Panel codes such as A1, U2 and W1 mapped to the exact area of the body so you can see what was marked.',
      },
      {
        title: 'Odometer verification',
        body: 'The auction-day mileage reading and whether the sheet records an odometer discrepancy.',
      },
      {
        title: 'Translated inspector notes',
        body: 'The inspector comments translated from Japanese, including items that are easy to miss in a photo.',
      },
      {
        title: 'Factory equipment',
        body: 'The equipment and options recorded on the sheet, so you can compare the car against the listing.',
      },
      {
        title: 'Auction provenance',
        body: 'Auction house, lot number and auction date, giving you a verifiable reference for the record.',
      },
    ],
  },
  how: {
    eyebrow: 'How it works',
    title: 'Three steps from chassis to confidence.',
    body: 'No account and no sales call are required to see whether a record exists. You only pay when you decide to unlock the full report.',
    steps: [
      {
        title: 'Enter the chassis number',
        body: 'Paste the chassis number from the auction listing. We validate the format before contacting the provider.',
      },
      {
        title: 'We match the sheet',
        body: 'The provider is queried server-side. You see the vehicle identity, grade and mileage before paying.',
      },
      {
        title: 'Unlock and share',
        body: 'Pay through SSLCommerz and the full translated report unlocks immediately on a private link you can keep.',
      },
    ],
  },
  sample: {
    eyebrow: 'Inside the report',
    title: 'The detail that changes the decision.',
    body: 'A grade alone is not enough. The sheet shows where the damage is, how the inspector described it and what the odometer reading was on auction day.',
    demoLabel: 'Sample report',
    gradeLabel: 'Grade',
    damageLabel: 'Damage codes',
    rows: [
      { label: 'Chassis', value: 'ZVW30-1234567' },
      { label: 'Make / model', value: 'Toyota Prius S' },
      { label: 'Year', value: '2019' },
      { label: 'Auction', value: 'USS Tokyo · Lot 30412' },
      { label: 'Mileage', value: '42,300 km' },
      { label: 'Colour', value: 'Pearl white' },
    ],
    damageCodes: ['A1', 'U2', 'W1'],
    note: 'Rear bumper scratched. Left rear quarter panel repaired and repainted. Underbody inspected, no structural damage recorded.',
    disclaimer:
      'Illustrative sample. A real report is generated from the provider record for the chassis you search.',
  },
  coverage: {
    eyebrow: 'Coverage',
    title: 'Built around the Japanese used-car market.',
    body: 'Most Japanese domestic-market vehicles sold through the major auction groups can be checked. If a record is missing, our team can still help you request a manual search.',
    makesLabel: 'Common makes',
    housesLabel: 'Auction groups',
    makes: [
      'Toyota',
      'Honda',
      'Nissan',
      'Mazda',
      'Subaru',
      'Mitsubishi',
      'Suzuki',
      'Daihatsu',
      'Lexus',
    ],
    houses: ['USS', 'TAA', 'AUCNET', 'CAA', 'JU'],
    note: 'Coverage depends on the provider record for the exact chassis number. A missing record does not necessarily mean the car was never auctioned.',
  },
  pricing: {
    eyebrow: 'Pricing',
    title: 'One report. One clear price.',
    body: 'You see whether a record exists before paying. The price below unlocks the full translated report and keeps the private link active.',
    priceSuffix: 'per chassis',
    includes: [
      'Translated auction sheet for the searched chassis',
      'Overall, exterior and interior grades explained',
      'Damage map with panel codes and repair notes',
      'Odometer verification and inspector comments',
      'Private report link you can keep and share',
    ],
    cta: 'Start with a chassis search',
    paymentNote: 'Secure payment through SSLCommerz — cards, bKash and mobile banking.',
    refundNote:
      'If the provider returns no usable sheet after payment, contact us and we will review a refund.',
    deliveryNote:
      'Digital delivery. The report unlocks on the same page as soon as payment is verified.',
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Before you unlock.',
    items: [
      {
        question: 'What is a Japanese auction sheet?',
        answer:
          'It is the inspection record written when a car is entered into a Japanese used-car auction. It records the grade, mileage, damage marks and inspector comments. It is not a warranty or a replacement for a physical inspection.',
      },
      {
        question: 'Where does the data come from?',
        answer:
          'Searches are sent server-side to our JP Sheet Business integration. When provider credentials are not configured on an environment, the page labels representative demo data clearly so no one mistakes it for a live record.',
      },
      {
        question: 'What happens if my chassis is not found?',
        answer:
          'You are not charged for a search. Check the chassis number against the listing and retry, or send it to our team on WhatsApp and we will run a manual check.',
      },
      {
        question: 'How quickly is the report delivered?',
        answer:
          'The report unlocks immediately after the payment gateway verifies the transaction. It stays available on a private link, so you can open it again later.',
      },
      {
        question: 'Can I check a car I have not bought yet?',
        answer:
          'Yes. That is the point. Verify the sheet before you bid, place a deposit or ship a car. The report describes the auction record, not the current condition of the vehicle today.',
      },
      {
        question: 'What if the report looks wrong?',
        answer:
          'Contact us with the report reference and the chassis number. If the provider returned no usable record, we will review the payment and make it right.',
      },
    ],
  },
  cta: {
    title: 'Check the sheet before the hammer falls.',
    body: 'A five-minute check can save a five-year repair bill. Search the chassis, read the grade and decide with the record in front of you.',
    button: 'Verify a chassis number',
    secondary: 'Talk to our team',
  },
};

const bn: AuctionCopy = {
  hero: {
    eyebrow: 'জাপানি নিলাম ইন্টেলিজেন্স',
    title: 'বিড করার আগে শিটটি জেনে নিন।',
    subtitle:
      'যেকোনো জাপানি চেসিস নম্বর সার্চ করুন এবং অনুবাদ করা নিলাম শিট রিপোর্ট পান — গ্রেড, ড্যামেজ কোড, মাইলেজ ও ইন্সপেক্টরের নোট — গাড়ির জন্য সিদ্ধান্ত নেওয়ার আগেই।',
    searchLabel: 'চেসিস নম্বর বা VIN',
    searchPlaceholder: 'যেমন ZVW30-1234567 বা JTDKARFU2J3060748',
    searchCta: 'ডিকোড ও যাচাই করুন',
    searching: 'গাড়ি ডিকোড ও নিলাম রেকর্ড খোঁজা হচ্ছে',
    helper:
      'জাপানি চেসিস নম্বর বা ১৭ অক্ষরের VIN দিন। আমরা গাড়ির পরিচয় ডিকোড করি, তারপর জাপানি নিলাম রেকর্ড খুঁজি।',
    samplesLabel: 'নমুনা দেখুন',
    samples: ['ZVW30-1234567', 'GP5-1234567', 'NKE165-1234567'],
    trust: [
      { title: 'গ্রেডের ব্যাখ্যা', body: 'ওভারঅল, এক্সটেরিয়র ও ইন্টেরিয়র গ্রেড সহজ ভাষায়।' },
      { title: 'ড্যামেজ কোড', body: 'কোন প্যানেলে কী সমস্যা, তা নির্দিষ্ট জায়গায় দেখানো হয়।' },
      { title: 'কয়েক মিনিটে ডেলিভারি', body: 'পেমেন্ট যাচাই হলেই শেয়ারযোগ্য রিপোর্ট আনলক হয়।' },
    ],
  },
  results: {
    foundEyebrow: 'রেকর্ড পাওয়া গেছে',
    sandboxNote:
      'প্রিভিউ ডেটা: এই এনভায়রনমেন্টে JP Sheet Business ক্রেডেনশিয়াল সেট করা নেই, তাই প্রতিনিধিত্বমূলক ডেমো ডেটা দেখানো হচ্ছে।',
    liveNote:
      'লাইভ JP Sheet Business রেকর্ড। পেমেন্টের আগে চেসিস নম্বরটি লিস্টিংয়ের সঙ্গে মিলিয়ে নিন।',
    summaryTitle: 'নিলামে থাকা গাড়ি',
    labels: {
      chassis: 'চেসিস',
      vehicle: 'মেক / মডেল',
      year: 'বছর',
      grade: 'নিলাম গ্রেড',
      mileage: 'মাইলেজ',
      auction: 'নিলাম হাউস',
      lot: 'লট',
      date: 'নিলামের তারিখ',
      color: 'রং',
      engine: 'ইঞ্জিন',
      transmission: 'ট্রান্সমিশন',
      body: 'বডি',
    },
    lockedTitle: 'সম্পূর্ণ শিট লক করা আছে',
    lockedBody:
      'রিপোর্টে থাকে অনুবাদ করা ইন্সপেক্টর নোট, ড্যামেজ ম্যাপ, ইকুইপমেন্ট তালিকা ও ওডোমিটার যাচাই। একবার আনলক করলে লিংকটি আপনার কাছে থাকবে।',
    lockedRows: [
      'প্যানেলভিত্তিক ড্যামেজ ও রিপেয়ার নোট',
      'জাপানি থেকে অনুবাদ করা ইন্সপেক্টরের মন্তব্য',
      'ওডোমিটার ও নিলামের দিনের মাইলেজ যাচাই',
      'শিটে থাকা ফ্যাক্টরি ইকুইপমেন্টের তালিকা',
    ],
    unlockCta: 'সম্পূর্ণ রিপোর্ট আনলক করুন',
    openCta: 'আনলক করা রিপোর্ট খুলুন',
    paidBadge: 'আনলকড',
    askSpecialist: 'বিশেষজ্ঞের সঙ্গে কথা বলুন',
    priceLabel: 'একবারের রিপোর্ট মূল্য',
    reportRefLabel: 'রিপোর্ট রেফারেন্স',
    notFoundTitle: 'এই চেসিসের কোনো নিলাম রেকর্ড নেই',
    notFoundBody:
      'প্রোভাইডার এই নম্বরের কোনো শিট ফেরত দেয়নি। লিস্টিংয়ের সঙ্গে চেসিস মিলিয়ে আবার চেষ্টা করুন, অথবা আমাদের টিমকে ম্যানুয়াল চেক করতে বলুন।',
    notFoundCta: 'অন্য চেসিস দিয়ে চেষ্টা করুন',
    invalidTitle: 'চেসিস নম্বরটি সঠিক নয়',
    invalidBody:
      'সম্পূর্ণ চেসিস নম্বর দিন, ৪–২৫ অক্ষর, শুধু ইংরেজি অক্ষর ও সংখ্যা। হাইফেন থাকতে পারে, তবে বাধ্যতামূলক নয়।',
    unavailableTitle: 'নিলাম রেকর্ড এখন পাওয়া যাচ্ছে না',
    unavailableBody:
      'প্রোভাইডার সময়মতো সাড়া দেয়নি। সার্চের জন্য কোনো চার্জ নেওয়া হয়নি। একটু পরে আবার চেষ্টা করুন বা ম্যানুয়াল চেকের জন্য যোগাযোগ করুন।',
    errorTitle: 'সার্চ সম্পন্ন করা যায়নি',
    errorBody:
      'নিলাম প্রোভাইডারের সঙ্গে যোগাযোগে সমস্যা হয়েছে। কোনো পেমেন্ট নেওয়া হয়নি। আবার চেষ্টা করুন।',
    retry: 'আবার সার্চ করুন',
    manualCheck: 'ম্যানুয়াল চেকের অনুরোধ',
    resultsRegion: 'নিলাম ভেরিফিকেশন ফলাফল',
    decoder: {
      eyebrow: 'গাড়ির পরিচয় ডিকোড হয়েছে',
      vinBadge: '১৭ অক্ষরের VIN',
      jdmBadge: 'জাপানি চেসিস কোড',
      labels: {
        make: 'মেক',
        model: 'মডেল',
        year: 'বছর',
        years: 'বছরসমূহ',
        chassisCode: 'চেসিস কোড',
        serial: 'সিরিয়াল',
        series: 'সিরিজ',
        trim: 'ট্রিম',
        generation: 'জেনারেশন',
        body: 'বডি',
        doors: 'দরজা',
        engine: 'ইঞ্জিন',
        fuel: 'ফুয়েল',
        transmission: 'ট্রান্সমিশন',
        drive: 'ড্রাইভ',
        plant: 'প্ল্যান্ট',
        wmi: 'WMI',
        wmiCountry: 'WMI দেশ',
        cylinders: 'সিলিন্ডার',
        horsepower: 'হর্সপাওয়ার',
      },
      caveat:
        'ডিকোডার গাড়ির মডেল ও ফ্যাক্টরি স্পেসিফিকেশন বলে; এই নির্দিষ্ট গাড়ির দুর্ঘটনা, মাইলেজ বা নিলাম ইতিহাস নয়।',
      attributionPrefix: 'ডিকোড করেছে',
      attributionLink: 'JP Sheet Decoder',
      noAuctionTitle: 'গাড়ি ডিকোড হয়েছে — জাপানি নিলাম রেকর্ড পাওয়া যায়নি',
      noAuctionBody:
        'গাড়ির পরিচয় ডিকোড হয়েছে, তবে এই চেসিসের কোনো জাপানি নিলাম রেকর্ড প্রোভাইডার ফেরত দেয়নি। লিস্টিংয়ের সঙ্গে নম্বর মিলিয়ে দেখুন, অথবা আমাদের টিমকে ম্যানুয়াল সার্চের অনুরোধ করুন।',
      unavailableBody:
        'গাড়ির পরিচয় ডিকোড হয়েছে, তবে নিলাম রেকর্ড এখন পাওয়া যাচ্ছে না। সার্চের জন্য চার্জ নেওয়া হয়নি। একটু পরে আবার চেষ্টা করুন বা ম্যানুয়াল চেকের অনুরোধ করুন।',
    },
  },
  features: {
    eyebrow: 'রিপোর্টে যা থাকে',
    title: 'এমন শিট যা আপনি সত্যিই পড়তে পারবেন।',
    body: 'জাপানি নিলাম শিট ঘন, হাতে লেখা এবং কোডে ভরা। আমরা শিটটি অনুবাদ করি এবং প্রতিটি গ্রেড ও ড্যামেজ মার্ক আপনার গাড়ির জন্য কী বোঝায়, তা ব্যাখ্যা করি।',
    items: [
      {
        title: 'ওভারঅল নিলাম গ্রেড',
        body: 'মূল গ্রেডের সঙ্গে এক্সটেরিয়র ও ইন্টেরিয়র গ্রেড, এবং সেগুলোর সহজ ব্যাখ্যা।',
      },
      {
        title: 'ড্যামেজ ও রিপেয়ার ম্যাপ',
        body: 'A1, U2, W1-এর মতো প্যানেল কোড বডির নির্দিষ্ট জায়গায় দেখানো হয়, যাতে আপনি বুঝতে পারেন কী চিহ্নিত হয়েছে।',
      },
      {
        title: 'ওডোমিটার যাচাই',
        body: 'নিলামের দিনের মাইলেজ রিডিং এবং শিটে ওডোমিটার অসঙ্গতি আছে কি না।',
      },
      {
        title: 'অনুবাদ করা ইন্সপেক্টর নোট',
        body: 'জাপানি থেকে অনুবাদ করা ইন্সপেক্টরের মন্তব্য, যেগুলো ছবিতে সহজে ধরা পড়ে না।',
      },
      {
        title: 'ফ্যাক্টরি ইকুইপমেন্ট',
        body: 'শিটে থাকা ইকুইপমেন্ট ও অপশনের তালিকা, যাতে লিস্টিংয়ের সঙ্গে তুলনা করতে পারেন।',
      },
      {
        title: 'নিলামের প্রমাণ',
        body: 'নিলাম হাউস, লট নম্বর ও তারিখ — রেকর্ডটির যাচাইযোগ্য রেফারেন্স।',
      },
    ],
  },
  how: {
    eyebrow: 'যেভাবে কাজ করে',
    title: 'চেসিস থেকে আত্মবিশ্বাস — তিন ধাপে।',
    body: 'রেকর্ড আছে কি না দেখতে অ্যাকাউন্ট বা সেলস কল লাগে না। আপনি সম্পূর্ণ রিপোর্ট আনলক করার সিদ্ধান্ত নিলে তখনই পেমেন্ট।',
    steps: [
      {
        title: 'চেসিস নম্বর দিন',
        body: 'নিলাম লিস্টিংয়ের চেসিস নম্বরটি দিন। প্রোভাইডারের কাছে যাওয়ার আগেই আমরা ফরম্যাট যাচাই করি।',
      },
      {
        title: 'আমরা শিট মিলিয়ে দেখি',
        body: 'প্রোভাইডারকে সার্ভার-সাইডে জিজ্ঞাসা করা হয়। পেমেন্টের আগেই গাড়ির পরিচয়, গ্রেড ও মাইলেজ দেখতে পান।',
      },
      {
        title: 'আনলক ও শেয়ার',
        body: 'SSLCommerz-এর মাধ্যমে পেমেন্ট করলে সম্পূর্ণ অনুবাদ করা রিপোর্ট সঙ্গে সঙ্গে একটি প্রাইভেট লিংকে আনলক হয়।',
      },
    ],
  },
  sample: {
    eyebrow: 'রিপোর্টের ভেতরে',
    title: 'যে বিস্তারিত সিদ্ধান্ত বদলে দেয়।',
    body: 'শুধু গ্রেড যথেষ্ট নয়। শিট দেখায় ড্যামেজ কোথায়, ইন্সপেক্টর কী লিখেছেন এবং নিলামের দিন ওডোমিটারে কী ছিল।',
    demoLabel: 'নমুনা রিপোর্ট',
    gradeLabel: 'গ্রেড',
    damageLabel: 'ড্যামেজ কোড',
    rows: [
      { label: 'চেসিস', value: 'ZVW30-1234567' },
      { label: 'মেক / মডেল', value: 'Toyota Prius S' },
      { label: 'বছর', value: '2019' },
      { label: 'নিলাম', value: 'USS Tokyo · লট 30412' },
      { label: 'মাইলেজ', value: '42,300 km' },
      { label: 'রং', value: 'পার্ল হোয়াইট' },
    ],
    damageCodes: ['A1', 'U2', 'W1'],
    note: 'পেছনের বাম্পার scratched। বাম পেছনের কোয়ার্টার প্যানেল মেরামত ও রিপেইন্ট করা হয়েছে। আন্ডারবডি পরীক্ষা হয়েছে, কোনো স্ট্রাকচারাল ড্যামেজ রেকর্ড নেই।',
    disclaimer:
      'এটি শুধু নমুনা। আপনি যে চেসিস সার্চ করবেন, তার প্রোভাইডার রেকর্ড থেকে আসল রিপোর্ট তৈরি হবে।',
  },
  coverage: {
    eyebrow: 'কাভারেজ',
    title: 'জাপানি used-car মার্কেটকে ঘিরে তৈরি।',
    body: 'প্রধান নিলাম গ্রুপের মাধ্যমে বিক্রি হওয়া বেশিরভাগ জাপানি ডোমেস্টিক গাড়ি যাচাই করা যায়। রেকর্ড না পাওয়া গেলে আমাদের টিম ম্যানুয়াল সার্চে সাহায্য করতে পারে।',
    makesLabel: 'সাধারণ মেক',
    housesLabel: 'নিলাম গ্রুপ',
    makes: [
      'Toyota',
      'Honda',
      'Nissan',
      'Mazda',
      'Subaru',
      'Mitsubishi',
      'Suzuki',
      'Daihatsu',
      'Lexus',
    ],
    houses: ['USS', 'TAA', 'AUCNET', 'CAA', 'JU'],
    note: 'কাভারেজ নির্দিষ্ট চেসিস নম্বরের প্রোভাইডার রেকর্ডের ওপর নির্ভর করে। রেকর্ড না থাকা মানেই গাড়িটি নিলামে ওঠেনি — এমন নয়।',
  },
  pricing: {
    eyebrow: 'মূল্য',
    title: 'একটি রিপোর্ট। একটি স্পষ্ট মূল্য।',
    body: 'পেমেন্টের আগেই দেখতে পান রেকর্ড আছে কি না। নিচের মূল্যে সম্পূর্ণ অনুবাদ করা রিপোর্ট আনলক হয় এবং প্রাইভেট লিংক সক্রিয় থাকে।',
    priceSuffix: 'প্রতি চেসিস',
    includes: [
      'সার্চ করা চেসিসের অনুবাদ করা নিলাম শিট',
      'ওভারঅল, এক্সটেরিয়র ও ইন্টেরিয়র গ্রেডের ব্যাখ্যা',
      'প্যানেল কোড ও রিপেয়ার নোটসহ ড্যামেজ ম্যাপ',
      'ওডোমিটার যাচাই ও ইন্সপেক্টরের মন্তব্য',
      'আপনার কাছে থাকা প্রাইভেট রিপোর্ট লিংক',
    ],
    cta: 'চেসিস সার্চ দিয়ে শুরু করুন',
    paymentNote: 'SSLCommerz-এর মাধ্যমে নিরাপদ পেমেন্ট — কার্ড, বিকাশ ও মোবাইল ব্যাংকিং।',
    refundNote:
      'পেমেন্টের পর প্রোভাইডার কোনো ব্যবহারযোগ্য শিট না দিলে যোগাযোগ করুন, আমরা রিফান্ড পর্যালোচনা করব।',
    deliveryNote: 'ডিজিটাল ডেলিভারি। পেমেন্ট যাচাই হলেই একই পেজে রিপোর্ট আনলক হয়।',
  },
  faq: {
    eyebrow: 'প্রশ্ন',
    title: 'আনলক করার আগে।',
    items: [
      {
        question: 'জাপানি নিলাম শিট কী?',
        answer:
          'জাপানি used-car নিলামে গাড়ি তোলার সময় যে ইন্সপেকশন রেকর্ড লেখা হয়, সেটিই নিলাম শিট। এতে গ্রেড, মাইলেজ, ড্যামেজ মার্ক ও ইন্সপেক্টরের মন্তব্য থাকে। এটি ওয়ারেন্টি নয়, শারীরিক ইন্সপেকশনের বিকল্পও নয়।',
      },
      {
        question: 'ডেটা কোথা থেকে আসে?',
        answer:
          'সার্চ আমাদের JP Sheet Business ইন্টিগ্রেশনে সার্ভার-সাইডে পাঠানো হয়। কোনো এনভায়রনমেন্টে প্রোভাইডার ক্রেডেনশিয়াল সেট না থাকলে পেজে স্পষ্টভাবে ডেমো ডেটা লেখা থাকে, যাতে লাইভ রেকর্ড ভেবে ভুল না হয়।',
      },
      {
        question: 'চেসিস না পাওয়া গেলে কী হয়?',
        answer:
          'সার্চের জন্য কোনো চার্জ নেওয়া হয় না। লিস্টিংয়ের সঙ্গে চেসিস মিলিয়ে আবার চেষ্টা করুন, অথবা হোয়াটসঅ্যাপে আমাদের টিমকে পাঠান — আমরা ম্যানুয়াল চেক করব।',
      },
      {
        question: 'রিপোর্ট কত দ্রুত পাওয়া যায়?',
        answer:
          'পেমেন্ট গেটওয়ে লেনদেন যাচাই করার সঙ্গে সঙ্গে রিপোর্ট আনলক হয়। প্রাইভেট লিংকে এটি থাকে, তাই পরে আবার খুলতে পারবেন।',
      },
      {
        question: 'যে গাড়ি কিনিনি, সেটাও চেক করা যায়?',
        answer:
          'হ্যাঁ, এটাই এর উদ্দেশ্য। বিড, ডিপোজিট বা শিপিংয়ের আগে শিট যাচাই করুন। রিপোর্টটি নিলামের রেকর্ড বর্ণনা করে, আজকের শারীরিক অবস্থা নয়।',
      },
      {
        question: 'রিপোর্ট ভুল মনে হলে কী করব?',
        answer:
          'রিপোর্ট রেফারেন্স ও চেসিস নম্বরসহ আমাদের জানান। প্রোভাইডার কোনো ব্যবহারযোগ্য রেকর্ড না দিলে আমরা পেমেন্ট পর্যালোচনা করে সমাধান করব।',
      },
    ],
  },
  cta: {
    title: 'হাতুড়ি পড়ার আগেই শিটটি দেখে নিন।',
    body: 'পাঁচ মিনিটের যাচাই পাঁচ বছরের মেরামতের খরচ বাঁচাতে পারে। চেসিস সার্চ করুন, গ্রেড পড়ুন, রেকর্ড সামনে রেখে সিদ্ধান্ত নিন।',
    button: 'চেসিস নম্বর যাচাই করুন',
    secondary: 'আমাদের টিমের সঙ্গে কথা বলুন',
  },
};

const copy: Record<Language, AuctionCopy> = { en, bn };

export function getAuctionCopy(language: Language): AuctionCopy {
  return copy[language] ?? en;
}
