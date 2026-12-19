import { Language } from '../types';

export interface CopyBundle {
  brandName: string;
  regionLabel: string;
  navHome: string;
  navAdvisor: string;
  navOptions: string;
  navMyFarm: string;
  navCheckIn: string;
  listen: string;
  stopListening: string;
  back: string;
  close: string;
  cancel: string;
  save: string;
  skip: string;
  start: string;
  explore: string;
  privacy: string;
  speaking: string;
  micIdlePlaceholder: string;
  micListeningPlaceholder: string;
  micUnsupported: string;
  micStartAria: string;
  micStopAria: string;
  sendMessageAria: string;

  // Welcome
  welcomeHeadline: string;
  welcomeSubline: string;
  welcomeImageAlt: string;
  languageLabel: string;
  consentQuestion: string;
  consentRemember: string;
  consentSession: string;
  returningPrompt: string;
  openMyFarm: string;
  privacyTitle: string;
  privacyBody: string;

  // Chat
  advisorTitle: string;
  stepOf: (step: number, total: number) => string;
  chatCompleteTitle: string;
  viewOptions: string;
  restartChat: string;
  advisorGreeting: string;
  stepPrompts: string[];
  stepOptions: string[][];
  freeformFallback: string;

  // Results
  resultsTitle: string;
  simpleMode: string;
  detailedMode: string;
  whyFitsPrefix: string;
  costToStart: string;
  firstIncome: string;
  workLevel: string;
  resultsDisclaimer: string;
  matchLabels: {
    High: string;
    Medium: string;
    Low: string;
  };
  matchBadges: {
    High: string;
    Medium: string;
    Low: string;
  };

  // Detail
  whyItFitsYou: string;
  watchOutFor: string;
  costAndTime: string;
  firstSteps: string;
  lessSureBecause: string;
  tryThis: string;
  savedToPlan: string;
  openCheckIn: string;
  talkToExpert: string;
  expertModalTitle: string;
  expertModalBody: string;
  expertTipTitle: string;
  expertTip1: string;
  expertTip2: string;
  expertTip3: string;
  askInChat: string;
  downloadSummary: string;

  // Check-in
  checkInSuffix: string;
  howIsGoing: (crop: string) => string;
  progressOptions: {
    planted: string;
    not_started: string;
    changed: string;
  };
  wasUseful: string;
  usefulOptions: {
    yes: string;
    somewhat: string;
    no: string;
  };
  checkInReplyPlanted: string;
  checkInReplyNotStarted: string;
  checkInReplyChanged: string;
  checkInReplyUsefulYes: string;
  checkInReplyUsefulOther: string;
  checkInNoteSaved: string;

  // My Farm
  myFarmTitle: string;
  savedDetails: string;
  pastRecommendations: string;
  yourData: string;
  downloadData: string;
  deleteData: string;
  downloadReady: string;
  deleteConfirmPrompt: string;
  deleteDone: string;
  editPrefix: string;
  savedPlanTag: string;
  fieldLabels: {
    location: string;
    landSize: string;
    waterSource: string;
    budget: string;
    goal: string;
    currentCrops: string;
  };
}

export const COPY: Record<Language, CopyBundle> = {
  en: {
    brandName: 'Agrohelp',
    regionLabel: 'Ghana Farm Advisor',
    navHome: 'Welcome',
    navAdvisor: 'Advisor',
    navOptions: 'Options',
    navMyFarm: 'My farm',
    navCheckIn: 'Check-in',
    listen: 'Listen',
    stopListening: 'Stop',
    back: 'Back',
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    skip: 'Skip',
    start: 'Start',
    explore: 'Explore',
    privacy: 'Privacy',
    speaking: 'Reading aloud...',
    micIdlePlaceholder: 'Type or tap mic...',
    micListeningPlaceholder: 'Listening... speak now',
    micUnsupported: 'Voice typing is not available in this browser. Please type your message.',
    micStartAria: 'Tap to speak',
    micStopAria: 'Stop voice recording',
    sendMessageAria: 'Send message',

    welcomeHeadline: 'Find out what to grow on your land',
    welcomeSubline: 'Ask by voice about crops, soil, and animals in simple words.',
    welcomeImageAlt: 'Friendly Ghanaian farmer standing in a green maize and cassava field',
    languageLabel: 'Language',
    consentQuestion: "Remember my farm so I don't ask again?",
    consentRemember: 'Yes, remember',
    consentSession: 'Just this chat',
    returningPrompt: 'Your saved farm notes are ready.',
    openMyFarm: 'Open My farm',
    privacyTitle: 'Your farm stays private',
    privacyBody:
      'Agrohelp only saves your crop and soil notes on your phone so you do not have to repeat yourself. You can clear them anytime.',

    advisorTitle: 'Agrohelp Advisor',
    stepOf: (step, total) => `Step ${Math.min(step, total)} of ${total}`,
    chatCompleteTitle: 'I have good options ready for your farm based on what you shared.',
    viewOptions: 'See my options',
    restartChat: 'Start over',
    advisorGreeting: "Hello! Let's find the best crops for your land. Where is your farm?",
    stepPrompts: [
      'Where is your farm?',
      'About how much land can you use?',
      'How do your crops get water?',
      'What is your budget for seeds and care?',
      'What is your main goal this season?',
    ],
    stepOptions: [
      ['Near Tamale, Northern Region', 'Near Kumasi, Ashanti Region', 'Near Techiman, Bono East'],
      ['Less than 1 acre', '1 to 5 acres', 'More than 5 acres'],
      ['Rain only', 'Borehole or well', 'Stream or irrigation'],
      ['Small budget', 'Medium budget', 'Larger budget'],
      ['Cash', 'Family food', 'Both'],
    ],
    freeformFallback:
      'Thanks for sharing. For local soil or pest checks, inspect young leaves weekly and ask your district MoFA extension officer before buying heavy sprays.',

    resultsTitle: 'Good options for your farm',
    simpleMode: 'Simple',
    detailedMode: 'Detailed',
    whyFitsPrefix: 'Why it fits you: ',
    costToStart: 'Cost to start',
    firstIncome: 'First income',
    workLevel: 'Work level',
    resultsDisclaimer: 'General advice. Check big decisions with your extension officer.',
    matchLabels: { High: 'High', Medium: 'Medium', Low: 'Low' },
    matchBadges: { High: 'High match', Medium: 'Medium match', Low: 'Low match' },

    whyItFitsYou: 'Why it fits you',
    watchOutFor: 'Watch out for',
    costAndTime: 'Cost and time',
    firstSteps: 'First steps',
    lessSureBecause: "I'm less sure because",
    tryThis: "I'll try this",
    savedToPlan: 'Saved to your farm plan',
    openCheckIn: 'Open check-in',
    talkToExpert: 'Talk to an expert',
    expertModalTitle: 'Talk to a local extension officer',
    expertModalBody:
      'A Ministry of Food and Agriculture (MoFA) extension officer in your district can check your exact soil, local rain dates, and best certified seed dealers.',
    expertTipTitle: 'Bring these three details',
    expertTip1: 'Your saved farm size, water source, and last season crop.',
    expertTip2: 'Any yellow, spotted, or chewed leaves from your plot.',
    expertTip3: 'A quick note on your budget before buying fertilizer or chemicals.',
    askInChat: 'Ask a question in chat',
    downloadSummary: 'Download farm note',

    checkInSuffix: 'check-in',
    howIsGoing: (crop) => `How is your ${crop.toLowerCase()} going?`,
    progressOptions: {
      planted: 'Planted it',
      not_started: "Haven't started",
      changed: 'Changed my mind',
    },
    wasUseful: 'Was the advice useful?',
    usefulOptions: {
      yes: 'Yes',
      somewhat: 'Somewhat',
      no: 'No',
    },
    checkInReplyPlanted:
      'Good work getting started. Keep checking young leaves early for pests and weed around Week 3.',
    checkInReplyNotStarted:
      'That is okay. Wait for two steady rains before planting and check your seed source first.',
    checkInReplyChanged:
      'No problem at all. You can go back to your options or edit your farm details anytime.',
    checkInReplyUsefulYes: 'Glad it helped! Your feedback is saved on your phone.',
    checkInReplyUsefulOther: 'Thanks for telling me. Add a short note below so we can keep improving.',
    checkInNoteSaved: 'Note saved to your check-in log.',

    myFarmTitle: 'My farm',
    savedDetails: 'Saved details',
    pastRecommendations: 'Past recommendations',
    yourData: 'Your data',
    downloadData: 'Download my data',
    deleteData: 'Delete my data',
    downloadReady: 'Your farm summary file has been downloaded.',
    deleteConfirmPrompt: 'Tap again to confirm deleting all saved farm notes.',
    deleteDone: 'All saved farm notes have been cleared from this device.',
    editPrefix: 'Edit',
    savedPlanTag: 'In your plan',
    fieldLabels: {
      location: 'Location',
      landSize: 'Land size',
      waterSource: 'Water source',
      budget: 'Budget',
      goal: 'Goal',
      currentCrops: 'Current crops',
    },
  },
  tw: {
    brandName: 'Agrohelp',
    regionLabel: 'Ghana Kuayɛ Fotufoɔ',
    navHome: 'Akwaaba',
    navAdvisor: 'Fotufoɔ',
    navOptions: 'Nneɛma',
    navMyFarm: 'M’afuo',
    navCheckIn: 'Nkɔsoɔ',
    listen: 'Tie',
    stopListening: 'Gyae',
    back: 'San kɔ',
    close: 'To mu',
    cancel: 'Gyae',
    save: 'Sie',
    skip: 'Tra',
    start: 'Hyɛ aseɛ',
    explore: 'Hwɛ mu',
    privacy: 'Ahintasɛm',
    speaking: 'Ɛrekenkan...',
    micIdlePlaceholder: 'Twerɛ anaa mia mic...',
    micListeningPlaceholder: 'Ɛretie... kasa seesei',
    micUnsupported: 'Ɛnne ntwerɛ nni brɔsaa yi mu. Yɛsrɛ twerɛ w’asɛm.',
    micStartAria: 'Mia na kasa',
    micStopAria: 'Gyae kasa',
    sendMessageAria: 'Soma asɛm',

    welcomeHeadline: 'Hu nea ɛyɛ ma w’asaase so duadua',
    welcomeSubline: 'Fa wo nne bisa nnɔbae, asaase, ne mmoa ho asɛm wɔ kasa a ɛda hɔ mu.',
    welcomeImageAlt: 'Ghana okuafoɔ a ɔserew gyina aburo ne bankye afuo mu',
    languageLabel: 'Kasa',
    consentQuestion: 'Menkae w’afuo ho nsɛm na mamisa bio?',
    consentRemember: 'Aane, kae',
    consentSession: 'Saa nkɔmmɔ yi nkoaa',
    returningPrompt: 'W’afuo ho nsɛm a yɛasie no wɔ hɔ.',
    openMyFarm: 'Bue M’afuo',
    privacyTitle: 'W’afuo ho nsɛm yɛ kokoam',
    privacyBody:
      'Agrohelp sie w’afuo ne asaase ho nsɛm wɔ wo fon so nkoaa na woannyi ano bio. Wobɛtumi apepa berɛ biara.',

    advisorTitle: 'Agrohelp Fotufoɔ',
    stepOf: (step, total) => `Anammɔn ${Math.min(step, total)} wɔ ${total} mu`,
    chatCompleteTitle: 'Mewɔ nnɔbae pa a ɛfata w’afuo sɛnea wokae no.',
    viewOptions: 'Hwɛ m’afuo akwan',
    restartChat: 'Hyɛ aseɛ foforɔ',
    advisorGreeting: 'Akwaaba! Ma yɛnhwehwɛ nnɔbae pa mma w’asaase. W’afuo wɔ he?',
    stepPrompts: [
      'W’afuo wɔ he?',
      'Asaase kɛseɛ sɛn na wobɛtumi aduadua so?',
      'Ɛhe na wo nnɔbae nya nsuo?',
      'Sika bɛn na wowɔ ma aba ne afuo hwɛ?',
      'Dɛn ne wo botae titire saa afe yi?',
    ],
    stepOptions: [
      ['Tamale ho, Northern Region', 'Kumasi ho, Ashanti Region', 'Techiman ho, Bono East'],
      ['Ɛnnuru eka 1', 'Eka 1 kɔsi 5', 'Ɛboro eka 5'],
      ['Nsuo tɔ nkoaa', 'Borehole anaa abura', 'Asubɔnten anaa nsuo gugu'],
      ['Sika ketewa', 'Sika mfinimfini', 'Sika kɛseɛ'],
      ['Sika', 'Abusua aduane', 'Mmienu no nyinaa'],
    ],
    freeformFallback:
      'Medaase sɛ woka kyerɛɛ me. Sɛ wopɛ asaase anaa mmoawa ho nhwehwɛmu a, hwɛ ahaban nketewa dapɛn biara na bisa wo district MoFA extension officer.',

    resultsTitle: 'Akwan pa ma w’afuo',
    simpleMode: 'Fɔm',
    detailedMode: 'Nkyerɛmu',
    whyFitsPrefix: 'Nea enti a ɛfata wo: ',
    costToStart: 'Ahyɛaseɛ ka',
    firstIncome: 'Sika a ɛdi kan',
    workLevel: 'Adwuma no',
    resultsDisclaimer: 'Afotuo kɛkɛ. Bisa wo extension officer ansa na woayɛ gyinae kɛseɛ.',
    matchLabels: { High: 'Kɛseɛ', Medium: 'Mfinimfini', Low: 'Ketewa' },
    matchBadges: { High: 'Ɛfata paa', Medium: 'Ɛfata kakra', Low: 'Ɛfata ketewa' },

    whyItFitsYou: 'Nea enti a ɛfata wo',
    watchOutFor: 'Hwɛ yie wɔ',
    costAndTime: 'Ka ne berɛ',
    firstSteps: 'Anammɔn a ɛdi kan',
    lessSureBecause: 'Mennyɛ sure paa ɛfiri sɛ',
    tryThis: 'Mɛsɔ wei ahwɛ',
    savedToPlan: 'Yɛasie wɔ w’afuo nhyehyɛe mu',
    openCheckIn: 'Bue nkɔsoɔ',
    talkToExpert: 'Ne ɔbenfoɔ nkasa',
    expertModalTitle: 'Ne district extension officer nkasa',
    expertModalBody:
      'MoFA extension officer a ɔwɔ wo mansini mu bɛtumi ahwɛ w’asaase, nsuo tɔ berɛ, ne aba pa a ɛfata.',
    expertTipTitle: 'Fa saa nneɛma mmiɛnsa yi kɔ',
    expertTip1: 'W’afuo kɛseɛ, nsuo bea, ne nea woduae afe a ɛtwaa mu.',
    expertTip2: 'Ahaban a ɛyɛ akɔkɔsradeɛ anaa mmoawa awe.',
    expertTip3: 'Wo sika nhyehyɛe ansa na woatɔ nnuro anaa asase aduro.',
    askInChat: 'Bisa asɛm wɔ nkɔmmɔ mu',
    downloadSummary: 'Twe afuo krataa',

    checkInSuffix: 'nkɔsoɔ',
    howIsGoing: (crop) => `Wo ${crop.toLowerCase()} kɔ sɛn?`,
    progressOptions: {
      planted: 'Madua',
      not_started: 'Menhyɛɛ aseɛ',
      changed: 'Masesa m’adwene',
    },
    wasUseful: 'Afotuo no boaa wo?',
    usefulOptions: {
      yes: 'Aane',
      somewhat: 'Kakra',
      no: 'Daabi',
    },
    checkInReplyPlanted: 'Adwuma pa! Hwɛ ahaban nketewa ntɛm sɛ mmoawa wɔ so na dɔ nwura dapɛn 3 mu.',
    checkInReplyNotStarted: 'Ɛnyɛ hwee. Twɛn nsuo mmienu a ɛtɔ yie ansa na woadua.',
    checkInReplyChanged: 'Ɛnyɛ hwee koraa. Wobɛtumi asan akɔhwɛ akwan foforɔ berɛ biara.',
    checkInReplyUsefulYes: 'Ɛyɛ me dɛ sɛ ɛboaa wo! Yɛasie wo mmuae wɔ wo fon so.',
    checkInReplyUsefulOther: 'Medaase. Twerɛ nsɛm ketewa wɔ aseɛ ha.',
    checkInNoteSaved: 'Yɛasie wo nkrataa wɔ nkɔsoɔ mu.',

    myFarmTitle: 'M’afuo',
    savedDetails: 'Nsɛm a yɛasie',
    pastRecommendations: 'Afotuo a atwa mu',
    yourData: 'Wo nsɛm',
    downloadData: 'Twe me nsɛm',
    deleteData: 'Pepa me nsɛm',
    downloadReady: 'Yɛatwe w’afuo krataa no awie.',
    deleteConfirmPrompt: 'Mia bio na si so dua sɛ wopɛ sɛ wopepa wo nsɛm nyinaa.',
    deleteDone: 'Yɛapepa w’afuo nsɛm nyinaa afiri fon yi so.',
    editPrefix: 'Sesa',
    savedPlanTag: 'Wɔ wo nhyehyɛe mu',
    fieldLabels: {
      location: 'Bea',
      landSize: 'Asaase kɛseɛ',
      waterSource: 'Nsuo bea',
      budget: 'Sika',
      goal: 'Botae',
      currentCrops: 'Nnɔbae a ɛwɔ hɔ',
    },
  },
};
