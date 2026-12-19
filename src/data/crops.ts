import { ConfidenceLevel, CropOption, FarmProfile, Language, RankedCrop } from '../types';

export const CROP_CATALOG: CropOption[] = [
  {
    id: 'maize',
    name: { en: 'Maize', tw: 'Aburo' },
    confidence: 'High',
    whyFitsShort: {
      en: 'Grows well with rain only and sells fast at local markets.',
      tw: 'Ɛnyini yie wɔ nsuo tɔ nkoaa so na ɛtɔn ntɛm wɔ dwa mu.',
    },
    whyFitsLong: {
      en: 'Maize grows well on 2 acres with rain only. It fits a small budget and gives fast cash sales at local markets after harvest.',
      tw: 'Aburo nyini yie wɔ eka 2 so wɔ nsuo tɔ nkoaa mu. Ɛfata sika ketewa na ɛma sika ntɛm wɔ dwa mu.',
    },
    detailedNote: {
      en: 'Plant Obatanpa or Omankwa seeds at the start of the rains, 80 cm apart.',
      tw: 'Dua Obatanpa anaa Omankwa aba berɛ a nsuo hyɛ aseɛ, nsɛmpɛn 80 cm.',
    },
    watchOutFor: {
      en: 'Check young leaves early for fall armyworm caterpillars, and clear weeds in the first 3 weeks so they do not choke the plants.',
      tw: 'Hwɛ ahaban nketewa ntɛm ma fall armyworm mmoawa, na dɔ nwura wɔ adapɛn 3 a ɛdi kan mu.',
    },
    costLabel: { en: 'Low', tw: 'Ketewa' },
    costAmount: '₵450',
    costNumeric: 450,
    firstIncome: { en: '3–4 mo', tw: 'Bosome 3–4' },
    workLevel: { en: 'Medium', tw: 'Mfinimfini' },
    firstSteps: {
      en: [
        '1. Buy certified Obatanpa or Omankwa seed',
        '2. Clear land and wait for two steady rains',
        '3. Plant 2 seeds per hole, 80 cm apart',
      ],
      tw: [
        '1. Tɔ Obatanpa anaa Omankwa aba pa',
        '2. Dɔ asaase no na twɛn nsuo mmienu a ɛtɔ yie',
        '3. Dua aba 2 wɔ amena baako mu, 80 cm ntam',
      ],
    },
    lessSureBecause: {
      en: 'I do not know what you grew on this plot last year or if your soil needs extra compost or fertilizer.',
      tw: 'Minnim nea woduae wɔ asaase yi so afe a ɛtwaa mu anaa sɛ w’asaase hia nnuane ka ho.',
    },
    extensionNote: {
      en: 'Ask your local MoFA officer about current NPK fertilizer timing and armyworm trap updates in your district.',
      tw: 'Bisa wo district MoFA officer NPK aduro ne armyworm ho nhyehyɛe foforɔ.',
    },
  },
  {
    id: 'tomatoes',
    name: { en: 'Tomatoes', tw: 'Ntoosi' },
    confidence: 'Medium',
    whyFitsShort: {
      en: 'Strong cash price, though rain-only plants need mulch.',
      tw: 'Ɛbɔ boɔ yie, nanso nsuo tɔ nkoaa hia mulch.',
    },
    whyFitsLong: {
      en: 'Tomatoes bring strong cash returns within 2 to 3 months. With rain only, dry-grass mulch helps protect moisture and keeps fruit clean.',
      tw: 'Ntoosi ma sika pa wɔ bosome 2 kɔsi 3 mu. Sɛ nsuo tɔ nkoaa a, fa wura wosow kata aseɛ.',
    },
    detailedNote: {
      en: 'Start in a small shaded nursery bed for 3 weeks, then transplant to raised ridges.',
      tw: 'Hyɛ aseɛ wɔ nnua nwini ase adapɛn 3 ansa na woatu akɔdua ntɔkɔma so.',
    },
    watchOutFor: {
      en: 'Blight and fruit worms spread fast during heavy wet weeks. Space plants wide for air and stake taller stems off the wet soil.',
      tw: 'Yareɛ ne mmoawa ba ntɛm wɔ nsuo pii berɛ mu. Gyae kwan wɔ nnɔbae ntam na si nnua boa.',
    },
    costLabel: { en: 'Medium', tw: 'Mfinimfini' },
    costAmount: '₵700',
    costNumeric: 700,
    firstIncome: { en: '2–3 mo', tw: 'Bosome 2–3' },
    workLevel: { en: 'High', tw: 'Pii' },
    firstSteps: {
      en: [
        '1. Build a shaded nursery bed and sow seeds lightly',
        '2. Prepare raised ridges with dry compost or manure',
        '3. Transplant seedlings in the cool late afternoon',
      ],
      tw: [
        '1. Yɛ nursery bed wɔ nwini mu na gu aba',
        '2. Yɛ ntɔkɔma fa sumina anaa compost gu mu',
        '3. Tu nnɔbae dua anwummerɛ berɛ a awia adwo',
      ],
    },
    lessSureBecause: {
      en: 'Market prices swing quickly when many farms harvest the same week, and dry spells can stress young fruit.',
      tw: 'Dwa boɔ sesa ntɛm sɛ akuafoɔ pii twa dɔbae baako berɛ koro mu.',
    },
    extensionNote: {
      en: 'Confirm heat-tolerant varieties like Pectomech or Tropimech and ask about local buyer collection days.',
      tw: 'Bisa Pectomech anaa Tropimech aba ho nsɛm ne nea ɔbɛtɔ w’aduane.',
    },
  },
  {
    id: 'poultry',
    name: { en: 'Poultry', tw: 'Nkokoɔ' },
    confidence: 'Low',
    whyFitsShort: {
      en: 'Steady cash sales, but feed and coop costs stretch a small budget.',
      tw: 'Ɛma sika daa, nanso aduane ne dan ka yɛ kɛseɛ.',
    },
    whyFitsLong: {
      en: 'Poultry brings steady cash income all year without waiting on rains. However, feed, vaccines, and a safe coop cost more than a small crop budget.',
      tw: 'Nkokoɔ ma sika afe mũ nyinaa a wonhwɛ nsuo. Nanso aduane ne adan ka dɔɔso.',
    },
    detailedNote: {
      en: 'Start with 20 hardy local-cross chicks and keep clean waterers off the ground.',
      tw: 'Hyɛ aseɛ ne nkokɔmba 20 a wɔtumi gyina yareɛ ano na ma wɔn nsuo fɛfɛɛfɛ.',
    },
    watchOutFor: {
      en: 'Newcastle disease and dirty waterers can wipe out young birds fast. Follow a vaccination schedule from day one and keep litter dry.',
      tw: 'Newcastle yareɛ ne nsuo fii tumi kum nkokoɔ ntɛm. Ma wɔn panie berɛ ne berɛ mu.',
    },
    costLabel: { en: 'High', tw: 'Kɛseɛ' },
    costAmount: '₵1,200',
    costNumeric: 1200,
    firstIncome: { en: '2–3 mo', tw: 'Bosome 2–3' },
    workLevel: { en: 'Daily', tw: 'Daa' },
    firstSteps: {
      en: [
        '1. Build a breezy, dry shelter safe from rain and predators',
        '2. Source vaccinated day-old or 3-week hardy chicks',
        '3. Set up clean feeders, waterers, and a vaccine chart',
      ],
      tw: [
        '1. Si dan fɛfɛ a ɛwo na mframa fa mu yie',
        '2. Tɔ nkokɔmba a yɛapam wɔn panie dada',
        '3. Yɛ aduane ne nsuo kɛntɛn fɛfɛɛfɛ',
      ],
    },
    lessSureBecause: {
      en: 'I do not know the current price of maize bran and starter feed in your nearest town market.',
      tw: 'Minnim aburo aduane ne starter feed boɔ wɔ wo kurom dwa mu seesei.',
    },
    extensionNote: {
      en: 'Contact your district veterinary officer to confirm the Newcastle and Gumboro vaccine calendar.',
      tw: 'Frɛ wo district veterinary officer na confirm Newcastle ne Gumboro panie berɛ.',
    },
  },
  {
    id: 'groundnuts',
    name: { en: 'Groundnuts', tw: 'Nkateɛ' },
    confidence: 'High',
    whyFitsShort: {
      en: 'Hardy in dry spells and feeds your soil for next season.',
      tw: 'Ɛgyina ɔpɛ ano na ɛma asaase no yɛ fɔm.',
    },
    whyFitsLong: {
      en: 'Groundnuts cope well with rain-only plots, need less fertilizer, and store safely until market prices improve.',
      tw: 'Nkateɛ nyini yie wɔ nsuo tɔ nkoaa so, ɛnhia aduro pii na wobɛtumi asie akyɛ.',
    },
    detailedNote: {
      en: 'Use Samnut 22 or Chinese variety; dry harvested pods thoroughly before bagging.',
      tw: 'Fa Samnut 22 anaa Chinese aba; hata nkateɛ no yie ansa na woagu bɔtɔ mu.',
    },
    watchOutFor: {
      en: 'Damp storage causes mould and aflatoxin. Dry pods well in the sun and inspect for rosette leaf curl early.',
      tw: 'Sɛ ɛwo wɔ bɔtɔ mu a ɛsɛe. Hata no owia mu yie na hwɛ rosette yareɛ.',
    },
    costLabel: { en: 'Low', tw: 'Ketewa' },
    costAmount: '₵380',
    costNumeric: 380,
    firstIncome: { en: '3–4 mo', tw: 'Bosome 3–4' },
    workLevel: { en: 'Medium', tw: 'Mfinimfini' },
    firstSteps: {
      en: [
        '1. Choose sound, undamaged seed pods and shell lightly',
        '2. Plant on loose ridges 30–40 cm between rows',
        '3. Weed twice before pegs enter the soil',
      ],
      tw: [
        '1. Yi nkateɛ aba pa a ɛnna fɛɛfɛ',
        '2. Dua ntɔkɔma a emu dɔ so, 30–40 cm ntam',
        '3. Dɔ nwura mprenu ansa na awu asaase mu',
      ],
    },
    lessSureBecause: {
      en: 'Heavy clay soil can make harvesting pods harder and leave more nuts behind in the ground.',
      tw: 'Asaase a ɛyɛ dɔteɛ dɛnkyɛn ma nkateɛ tu yɛ den kakra.',
    },
    extensionNote: {
      en: 'Ask about drying tarps or community shelling machines to protect quality and market value.',
      tw: 'Bisa tarpaulin a wɔde hata nkateɛ ho nsɛm wɔ wo mansini mu.',
    },
  },
  {
    id: 'cassava',
    name: { en: 'Cassava', tw: 'Bankye' },
    confidence: 'Medium',
    whyFitsShort: {
      en: 'Low input cost and feeds both your family and market buyers.',
      tw: 'Ka no sua na ɛyɛ aduane ma abusua ne dwa nyinaa.',
    },
    whyFitsLong: {
      en: 'Cassava uses very little cash to start and stays resilient through dry months, ideal for family food security plus surplus sales.',
      tw: 'Bankye nhia sika pii na ɛtumi gyina ɔpɛ ano. Ɛyɛ ma abusua aduane ne tɔn.',
    },
    detailedNote: {
      en: 'Plant healthy Bankyehemaa or Esambankye stem cuttings at a slight slant, 1 m apart.',
      tw: 'Dua Bankyehemaa anaa Esambankye dua fɛfɛ, 1 mita wɔ baako ne baako ntam.',
    },
    watchOutFor: {
      en: 'Only use clean stem cuttings free of yellow mosaic stripes so the whole field stays healthy.',
      tw: 'Fa bankye dua a ɛnni yareɛ nkoaa na dua sɛnea afuo no bɛyɛ yie.',
    },
    costLabel: { en: 'Low', tw: 'Ketewa' },
    costAmount: '₵300',
    costNumeric: 300,
    firstIncome: { en: '9–12 mo', tw: 'Bosome 9–12' },
    workLevel: { en: 'Low', tw: 'Ketewa' },
    firstSteps: {
      en: [
        '1. Gather clean, mature stem cuttings (20–25 cm long)',
        '2. Mound or ridge topsoil at the start of the rains',
        '3. Weed carefully during the first 2 to 3 months',
      ],
      tw: [
        '1. Boaboa bankye dua fɛfɛ ano (20–25 cm)',
        '2. Yɛ ntɔkɔma berɛ a nsuo hyɛ aseɛ',
        '3. Dɔ nwura yie bosome 2 kɔsi 3 a ɛdi kan',
      ],
    },
    lessSureBecause: {
      en: 'Cassava takes longer before cash harvest, so it helps less if you need income within 4 months.',
      tw: 'Bankye di berɛ ansa na watwa, enti sɛ wohia sika ntɛm a ɛnna fɛ.',
    },
    extensionNote: {
      en: 'Check local gari processing groups near you so you can sell roots reliably after harvest.',
      tw: 'Bisa gari yɛfoɔ a wɔbɛn wo na ɛyɛ mmerɛ sɛ wobɛtɔn w’aduane.',
    },
  },
];

export const DEFAULT_PROFILE: FarmProfile = {
  location: 'Near Tamale, Northern Region',
  landSize: '2 acres',
  waterSource: 'Rain only',
  budget: 'Small budget',
  goal: 'Cash',
  currentCrops: 'Maize, Groundnuts',
};

export function getCropById(id: CropOption['id']): CropOption {
  return CROP_CATALOG.find((c) => c.id === id) ?? CROP_CATALOG[0];
}

export function rankRecommendations(
  profile: FarmProfile,
  language: Language
): RankedCrop[] {
  const water = profile.waterSource.toLowerCase();
  const budget = profile.budget.toLowerCase();
  const goal = profile.goal.toLowerCase();
  const land = profile.landSize.toLowerCase();

  const hasIrrigation = water.includes('borehole') || water.includes('stream') || water.includes('irrig');
  const isSmallBudget = budget.includes('small') || budget.includes('ketewa');
  const isLargeBudget = budget.includes('large') || budget.includes('kɛse');
  const wantsFood = goal.includes('food') || goal.includes('aduane');
  const isSmallLand = land.includes('less') || land.includes('0.5') || land.includes('1 acre');

  const baseOrder: CropOption['id'][] = ['maize', 'tomatoes', 'poultry'];

  // Default exact Stitch ordering for the default profile
  if (
    !hasIrrigation &&
    isSmallBudget &&
    !wantsFood &&
    !isSmallLand
  ) {
    return baseOrder.map((id) => {
      const crop = getCropById(id);
      return {
        ...crop,
        computedConfidence: crop.confidence,
        tailoredReason: crop.whyFitsShort[language],
      };
    });
  }

  const scored = CROP_CATALOG.map((crop) => {
    let score = 50;
    if (crop.id === 'maize') {
      score += 35;
      if (!hasIrrigation) score += 10;
      if (isSmallBudget) score += 10;
    }
    if (crop.id === 'tomatoes') {
      score += 20;
      if (hasIrrigation) score += 30;
      if (!isSmallBudget) score += 10;
      if (isSmallLand) score += 15;
    }
    if (crop.id === 'poultry') {
      score += 5;
      if (isLargeBudget) score += 35;
      if (isSmallLand) score += 20;
      if (!isSmallBudget) score += 15;
    }
    if (crop.id === 'groundnuts') {
      score += 18;
      if (!hasIrrigation) score += 20;
      if (wantsFood) score += 15;
    }
    if (crop.id === 'cassava') {
      score += 12;
      if (wantsFood) score += 32;
      if (isSmallBudget) score += 15;
    }
    return { crop, score };
  }).sort((a, b) => b.score - a.score);

  const top3 = scored.slice(0, 3);
  const tiers: ConfidenceLevel[] = ['High', 'Medium', 'Low'];

  return top3.map((item, idx) => {
    let tailored = item.crop.whyFitsShort[language];
    if (item.crop.id === 'tomatoes' && hasIrrigation && language === 'en') {
      tailored = 'Strong cash price and your water source helps keep fruit steady.';
    } else if (item.crop.id === 'poultry' && isLargeBudget && language === 'en') {
      tailored = 'Steady year-round sales and your budget covers starter feed and coop.';
    } else if (item.crop.id === 'cassava' && wantsFood && language === 'en') {
      tailored = 'Reliable staple food for your family with low seed cost.';
    }
    return {
      ...item.crop,
      computedConfidence: tiers[idx],
      tailoredReason: tailored,
    };
  });
}

export function buildPersonalizedWhyFits(
  crop: CropOption,
  profile: FarmProfile,
  language: Language
): string {
  if (language === 'tw') {
    return `${crop.name.tw} fata w’asaase (${profile.landSize}) wɔ ${profile.waterSource} ne ${profile.budget} so. ${crop.whyFitsLong.tw}`;
  }
  if (
    crop.id === 'maize' &&
    profile.landSize === DEFAULT_PROFILE.landSize &&
    profile.waterSource === DEFAULT_PROFILE.waterSource &&
    profile.budget === DEFAULT_PROFILE.budget
  ) {
    return crop.whyFitsLong.en;
  }
  return `${crop.name.en} fits ${profile.landSize} with ${profile.waterSource.toLowerCase()}, a ${profile.budget.toLowerCase()}, and a ${profile.goal.toLowerCase()} goal. ${crop.whyFitsShort.en}`;
}

export function answerAgronomyQuestion(
  question: string,
  profile: FarmProfile,
  language: Language,
  fallbackText: string
): string {
  const q = question.toLowerCase();

  if (q.includes('armyworm') || q.includes('worm') || q.includes('caterpillar') || q.includes('pest') || q.includes('mmoawa')) {
    return language === 'tw'
      ? 'Fall armyworm ba aburo ahaban nketewa mu. Hwɛ w’afuo anɔpa ntɛm dapɛn biara; fa nsonsoa anaa nim (neem) aduro kakra gu funu no mu na bisa MoFA sɛ ɛdɔɔso.'
      : 'Fall armyworm hides inside young maize leaf whorls. Check leaves early each morning; crush small clusters by hand, try neem extract early, and ask your district MoFA officer if damage spreads.';
  }

  if (q.includes('fertilizer') || q.includes('compost') || q.includes('soil') || q.includes('npk') || q.includes('asaase')) {
    return language === 'tw'
      ? 'Fa sumina anaa compost fra asaase no mu ansa na woadua. Sɛ wode NPK bɛyɛ adwuma a, fa gu fam nkyɛn (5 cm) dapɛn 2 wɔ aduadua akyi berɛ a asaase no wo.'
      : 'Mix well-rotted manure or compost into your soil before planting. For maize, apply a light side-dress of NPK about 2 weeks after germination when the soil is moist, placed 5 cm beside the stem.';
  }

  if (q.includes('rain') || q.includes('water') || q.includes('dry') || q.includes('nsuo')) {
    return language === 'tw'
      ? `Wo nsuo bea ne ${profile.waterSource}. Twɛn nsuo mmienu a ɛtɔ yie ansa na woadua, na fa wura wosow kata asaase so na nsuo nnyae ntɛm.`
      : `With ${profile.waterSource.toLowerCase()}, wait for two steady rains before planting maize or groundnuts. Spread dry grass mulch between rows to keep moisture in the soil during dry spells.`;
  }

  if (q.includes('tomato') || q.includes('ntoosi')) {
    return language === 'tw'
      ? 'Hyɛ ntoosi aseɛ wɔ nursery nwini ase adapɛn 3. Tu dua anwummerɛ na si nnua boa na aba no anka dɔteɛ fɔm.'
      : 'Start tomatoes in a shaded nursery bed for 3 weeks, transplant in the cool evening onto raised ridges, mulch heavily, and stake plants so fruit stays off wet soil.';
  }

  if (q.includes('maize') || q.includes('corn') || q.includes('aburo')) {
    return language === 'tw'
      ? 'Dua Obatanpa anaa Omankwa aba 2 wɔ amena baako mu (80 cm ntam). Dɔ nwura wɔ adapɛn 3 a ɛdi kan mu na nnɔbae no nyini ntɛm.'
      : 'Plant certified Obatanpa or Omankwa seed: 2 seeds per hole, spaced 80 cm between rows. Clear weeds within the first 3 weeks so young stalks grow strong.';
  }

  if (q.includes('chicken') || q.includes('poultry') || q.includes('nkoko')) {
    return language === 'tw'
      ? 'Ma nkokoɔ no dan fɛfɛ a ɛwo na nsuo fɛfɛɛfɛ. Hwɛ Newcastle ne Gumboro panie berɛ yie na fa wo sika hwɛ aduane ka.'
      : 'For poultry, budget for feed before buying chicks. Keep drinking water elevated and clean every morning, keep coop bedding dry, and follow your district vet vaccination schedule.';
  }

  if (q.includes('groundnut') || q.includes('peanut') || q.includes('nkate')) {
    return language === 'tw'
      ? 'Nkateɛ yɛ ma asaase a nsuo tɔ nkoaa so. Hata aba no owia mu yie ansa na woagu bɔtɔ mu.'
      : 'Groundnuts tolerate dry spells well and improve soil nitrogen for maize next year. Harvest on time and dry pods completely in the sun to prevent mould.';
  }

  if (q.includes('space') || q.includes('spacing') || q.includes('plant')) {
    return language === 'tw'
      ? 'Aburo: 80 cm wɔ nsaase ntam. Nkateɛ: 30–40 cm. Bankye: 1 mita. Kwan pa ma nnɔbae no nya owia ne mframa.'
      : 'Standard spacing helps sunlight and airflow: maize 80 cm between rows, groundnuts 30–40 cm between rows, and cassava 1 m apart.';
  }

  return fallbackText;
}
