import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, Compass, MessageSquare, Tractor } from 'lucide-react';
import {
  DEFAULT_PROFILE,
  answerAgronomyQuestion,
  getCropById,
  rankRecommendations,
} from './data/crops';
import { COPY } from './data/translations';
import { CheckInScreen } from './screens/CheckInScreen';
import { ChatScreen } from './screens/ChatScreen';
import { CropDetailScreen } from './screens/CropDetailScreen';
import { MyFarmScreen } from './screens/MyFarmScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import {
  AgrohelpState,
  CheckInRecord,
  ConsentMode,
  CropOption,
  FarmProfile,
  Language,
  ScreenId,
} from './types';
import { useSpeechSynthesis } from './utils/voice';

const STORAGE_KEY = 'agrohelp_state_v1';

function buildInitialChat(language: Language) {
  const c = COPY[language];
  return [
    {
      id: 'm-1',
      sender: 'assistant' as const,
      text: c.advisorGreeting,
      stepIndex: 1,
    },
    {
      id: 'm-2',
      sender: 'farmer' as const,
      text: DEFAULT_PROFILE.location,
    },
    {
      id: 'm-3',
      sender: 'assistant' as const,
      text: c.stepPrompts[1],
      stepIndex: 2,
    },
  ];
}

function createDefaultState(): AgrohelpState {
  return {
    language: 'en',
    consent: 'remember',
    profile: { ...DEFAULT_PROFILE },
    chatStep: 2,
    chatMessages: buildInitialChat('en'),
    savedCropIds: ['maize'],
    checkedSteps: {},
    checkIns: {},
    pastRecommendations: [
      {
        cropId: 'maize',
        confidence: 'High',
        dateLabel: { en: 'Today', tw: 'Ɛnnɛ' },
      },
      {
        cropId: 'tomatoes',
        confidence: 'Medium',
        dateLabel: { en: '2 weeks ago', tw: 'Adapɛn 2 ni' },
      },
    ],
    activeCropId: 'maize',
    resultsViewMode: 'simple',
  };
}

function loadInitialState(): AgrohelpState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AgrohelpState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      chatMessages:
        Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
          ? parsed.chatMessages
          : defaults.chatMessages,
      pastRecommendations:
        Array.isArray(parsed.pastRecommendations) && parsed.pastRecommendations.length > 0
          ? parsed.pastRecommendations
          : defaults.pastRecommendations,
      savedCropIds: Array.isArray(parsed.savedCropIds)
        ? parsed.savedCropIds
        : defaults.savedCropIds,
      checkedSteps: parsed.checkedSteps ?? {},
      checkIns: parsed.checkIns ?? {},
    };
  } catch {
    return createDefaultState();
  }
}

function emptyCheckIn(): CheckInRecord {
  return {
    progress: null,
    useful: null,
    notes: [],
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [state, setState] = useState<AgrohelpState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const { speakingId, speak, stop: stopSpeech } = useSpeechSynthesis();

  const copy = COPY[state.language];

  // Persist when consent is set to 'remember'
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (state.consent === 'remember') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage quota errors
      }
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, [state]);

  const navigate = useCallback(
    (next: ScreenId) => {
      stopSpeech();
      setHistory((prev) => [...prev, screen]);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [screen, stopSpeech]
  );

  const goBack = useCallback(() => {
    stopSpeech();
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen('welcome');
        return [];
      }
      const nextStack = [...prev];
      const previous = nextStack.pop()!;
      setScreen(previous);
      return nextStack;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [stopSpeech]);

  const rankedOptions = useMemo(
    () => rankRecommendations(state.profile, state.language),
    [state.profile, state.language]
  );

  const activeCrop = useMemo(
    () => getCropById(state.activeCropId),
    [state.activeCropId]
  );

  const activeConfidence = useMemo(() => {
    const ranked = rankedOptions.find((o) => o.id === state.activeCropId);
    if (ranked) return ranked.computedConfidence;
    const past = state.pastRecommendations.find((p) => p.cropId === state.activeCropId);
    if (past) return past.confidence;
    return activeCrop.confidence;
  }, [activeCrop.confidence, rankedOptions, state.activeCropId, state.pastRecommendations]);

  const handleSelectLanguage = (language: Language) => {
    setState((prev) => ({
      ...prev,
      language,
      chatMessages:
        prev.chatStep === 2 && prev.chatMessages.length === 3
          ? buildInitialChat(language)
          : prev.chatMessages,
    }));
  };

  const handleSelectConsent = (consent: ConsentMode) => {
    setState((prev) => ({ ...prev, consent }));
  };

  const applyStepAnswer = useCallback(
    (stepIndex: number, answerText: string, prev: AgrohelpState): FarmProfile => {
      const next = { ...prev.profile };
      if (stepIndex === 1) next.location = answerText;
      if (stepIndex === 2) next.landSize = answerText;
      if (stepIndex === 3) next.waterSource = answerText;
      if (stepIndex === 4) next.budget = answerText;
      if (stepIndex === 5) next.goal = answerText;
      return next;
    },
    []
  );

  const handleChatReply = (replyText: string) => {
    setState((prev) => {
      const c = COPY[prev.language];
      const farmerMsg = {
        id: `f-${Date.now()}`,
        sender: 'farmer' as const,
        text: replyText,
      };

      // Guided 5-step flow
      if (prev.chatStep <= 5) {
        const updatedProfile = applyStepAnswer(prev.chatStep, replyText, prev);
        const nextStep = prev.chatStep + 1;

        if (nextStep <= 5) {
          const assistantMsg = {
            id: `a-${Date.now() + 1}`,
            sender: 'assistant' as const,
            text: c.stepPrompts[nextStep - 1],
            stepIndex: nextStep,
          };
          return {
            ...prev,
            profile: updatedProfile,
            chatStep: nextStep,
            chatMessages: [...prev.chatMessages, farmerMsg, assistantMsg],
          };
        }

        // Completed Step 5!
        const updatedRanked = rankRecommendations(updatedProfile, prev.language);
        const topRec = updatedRanked[0];
        const assistantMsg = {
          id: `a-${Date.now() + 1}`,
          sender: 'assistant' as const,
          text: c.chatCompleteTitle,
        };
        const existingPast = prev.pastRecommendations.filter((p) => p.cropId !== topRec.id);
        return {
          ...prev,
          profile: updatedProfile,
          chatStep: 6,
          chatMessages: [...prev.chatMessages, farmerMsg, assistantMsg],
          pastRecommendations: [
            {
              cropId: topRec.id,
              confidence: topRec.computedConfidence,
              dateLabel: { en: 'Today', tw: 'Ɛnnɛ' },
            },
            ...existingPast,
          ].slice(0, 4),
        };
      }

      // Free-form agronomy Q&A after completing the 5 steps
      const answer = answerAgronomyQuestion(
        replyText,
        prev.profile,
        prev.language,
        c.freeformFallback
      );
      return {
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          farmerMsg,
          { id: `a-${Date.now() + 1}`, sender: 'assistant' as const, text: answer },
        ],
      };
    });
  };

  const handleChatSkip = () => {
    setState((prev) => {
      if (prev.chatStep > 5) return prev;
      const c = COPY[prev.language];
      const nextStep = prev.chatStep + 1;
      const nextMsg =
        nextStep <= 5
          ? {
              id: `a-${Date.now()}`,
              sender: 'assistant' as const,
              text: c.stepPrompts[nextStep - 1],
              stepIndex: nextStep,
            }
          : {
              id: `a-${Date.now()}`,
              sender: 'assistant' as const,
              text: c.chatCompleteTitle,
            };
      return {
        ...prev,
        chatStep: nextStep,
        chatMessages: [...prev.chatMessages, nextMsg],
      };
    });
  };

  const handleRestartChat = () => {
    setState((prev) => ({
      ...prev,
      chatStep: 1,
      chatMessages: [
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: COPY[prev.language].advisorGreeting,
          stepIndex: 1,
        },
      ],
    }));
  };

  const handleExploreCrop = (cropId: CropOption['id']) => {
    setState((prev) => ({ ...prev, activeCropId: cropId }));
    navigate('detail');
  };

  const handleToggleStep = (stepIndex: number) => {
    setState((prev) => {
      const current = prev.checkedSteps[prev.activeCropId] ?? [false, false, false];
      const next = [...current];
      next[stepIndex] = !next[stepIndex];
      return {
        ...prev,
        checkedSteps: {
          ...prev.checkedSteps,
          [prev.activeCropId]: next,
        },
      };
    });
  };

  const handleTryThis = () => {
    setState((prev) => {
      const alreadySaved = prev.savedCropIds.includes(prev.activeCropId);
      const nextSaved = alreadySaved
        ? prev.savedCropIds
        : [prev.activeCropId, ...prev.savedCropIds];
      const existingPast = prev.pastRecommendations.filter((p) => p.cropId !== prev.activeCropId);
      return {
        ...prev,
        savedCropIds: nextSaved,
        pastRecommendations: [
          {
            cropId: prev.activeCropId,
            confidence: activeConfidence,
            dateLabel: { en: 'Today', tw: 'Ɛnnɛ' },
          },
          ...existingPast,
        ].slice(0, 4),
      };
    });
  };

  const handleAskFromDetail = (question: string) => {
    setState((prev) => {
      const answer = answerAgronomyQuestion(
        question,
        prev.profile,
        prev.language,
        COPY[prev.language].freeformFallback
      );
      return {
        ...prev,
        chatStep: 6,
        chatMessages: [
          ...prev.chatMessages,
          { id: `f-${Date.now()}`, sender: 'farmer', text: question },
          { id: `a-${Date.now() + 1}`, sender: 'assistant', text: answer },
        ],
      };
    });
    navigate('chat');
  };

  const handleCheckInProgress = (progress: NonNullable<CheckInRecord['progress']>) => {
    setState((prev) => {
      const existing = prev.checkIns[prev.activeCropId] ?? emptyCheckIn();
      return {
        ...prev,
        checkIns: {
          ...prev.checkIns,
          [prev.activeCropId]: {
            ...existing,
            progress,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleCheckInUseful = (useful: NonNullable<CheckInRecord['useful']>) => {
    setState((prev) => {
      const existing = prev.checkIns[prev.activeCropId] ?? emptyCheckIn();
      return {
        ...prev,
        checkIns: {
          ...prev.checkIns,
          [prev.activeCropId]: {
            ...existing,
            useful,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleCheckInNote = (noteText: string) => {
    setState((prev) => {
      const existing = prev.checkIns[prev.activeCropId] ?? emptyCheckIn();
      const c = COPY[prev.language];
      const smartReply = answerAgronomyQuestion(
        noteText,
        prev.profile,
        prev.language,
        c.checkInNoteSaved
      );
      return {
        ...prev,
        checkIns: {
          ...prev.checkIns,
          [prev.activeCropId]: {
            ...existing,
            notes: [
              ...existing.notes,
              {
                id: `cn-${Date.now()}`,
                sender: 'farmer',
                text: noteText,
                timestamp: new Date().toISOString(),
              },
              {
                id: `ca-${Date.now() + 1}`,
                sender: 'assistant',
                text: smartReply,
                timestamp: new Date().toISOString(),
              },
            ],
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleUpdateField = (field: keyof FarmProfile, value: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  };

  const handleDownloadData = () => {
    const lines = [
      'Agrohelp — Farm Summary',
      '=======================',
      `Language: ${state.language === 'tw' ? 'Twi' : 'English'}`,
      `Location: ${state.profile.location}`,
      `Land size: ${state.profile.landSize}`,
      `Water source: ${state.profile.waterSource}`,
      `Budget: ${state.profile.budget}`,
      `Goal: ${state.profile.goal}`,
      `Current crops: ${state.profile.currentCrops}`,
      '',
      'Top Recommended Options:',
      ...rankedOptions.map(
        (opt, i) =>
          `${i + 1}. ${opt.name.en} (${opt.computedConfidence} match) — ${opt.costAmount}, ${opt.firstIncome.en}`
      ),
      '',
      `Saved plan crops: ${state.savedCropIds.join(', ') || 'None'}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agrohelp-farm-summary.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDeleteData = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    const fresh = createDefaultState();
    fresh.language = state.language;
    fresh.chatMessages = buildInitialChat(state.language);
    fresh.savedCropIds = [];
    setState(fresh);
  };

  const activeCheckIn = state.checkIns[state.activeCropId] ?? emptyCheckIn();
  const activeStepsChecked = state.checkedSteps[state.activeCropId] ?? [false, false, false];
  const showBottomTabs = screen === 'results' || screen === 'detail' || screen === 'my-farm';

  return (
    <div className={`min-h-screen bg-light-surface text-light-on-surface ${showBottomTabs ? 'pb-20' : ''}`}>
      {screen === 'welcome' && (
        <WelcomeScreen
          copy={copy}
          language={state.language}
          consent={state.consent}
          hasSavedData={state.savedCropIds.length > 0 || Boolean(state.profile.location)}
          onSelectLanguage={handleSelectLanguage}
          onSelectConsent={handleSelectConsent}
          onStart={() => navigate('chat')}
          onOpenMyFarm={() => navigate('my-farm')}
        />
      )}

      {screen === 'chat' && (
        <ChatScreen
          copy={copy}
          language={state.language}
          step={state.chatStep}
          messages={state.chatMessages}
          speakingId={speakingId}
          onSpeak={(text, id) => speak(text, id, state.language)}
          onBack={goBack}
          onReply={handleChatReply}
          onSkip={handleChatSkip}
          onSeeOptions={() => navigate('results')}
          onRestart={handleRestartChat}
        />
      )}

      {screen === 'results' && (
        <ResultsScreen
          copy={copy}
          language={state.language}
          profile={state.profile}
          options={rankedOptions}
          viewMode={state.resultsViewMode}
          speakingId={speakingId}
          onSpeak={(text, id) => speak(text, id, state.language)}
          onBack={goBack}
          onSetViewMode={(mode) => setState((prev) => ({ ...prev, resultsViewMode: mode }))}
          onExplore={handleExploreCrop}
        />
      )}

      {screen === 'detail' && (
        <CropDetailScreen
          copy={copy}
          language={state.language}
          profile={state.profile}
          crop={activeCrop}
          confidence={activeConfidence}
          checkedSteps={activeStepsChecked}
          isSaved={state.savedCropIds.includes(state.activeCropId)}
          speakingId={speakingId}
          onSpeak={(text, id) => speak(text, id, state.language)}
          onBack={goBack}
          onToggleStep={handleToggleStep}
          onTryThis={handleTryThis}
          onOpenCheckIn={() => navigate('checkin')}
          onAskInChat={handleAskFromDetail}
          onDownloadData={handleDownloadData}
        />
      )}

      {screen === 'checkin' && (
        <CheckInScreen
          copy={copy}
          language={state.language}
          crop={activeCrop}
          record={activeCheckIn}
          speakingId={speakingId}
          onSpeak={(text, id) => speak(text, id, state.language)}
          onBack={goBack}
          onSelectProgress={handleCheckInProgress}
          onSelectUseful={handleCheckInUseful}
          onAddNote={handleCheckInNote}
        />
      )}

      {screen === 'my-farm' && (
        <MyFarmScreen
          copy={copy}
          language={state.language}
          profile={state.profile}
          pastRecommendations={state.pastRecommendations}
          savedCropIds={state.savedCropIds}
          speakingId={speakingId}
          onSpeak={(text, id) => speak(text, id, state.language)}
          onBack={goBack}
          onUpdateField={handleUpdateField}
          onOpenCrop={handleExploreCrop}
          onDownloadData={handleDownloadData}
          onDeleteData={handleDeleteData}
        />
      )}

      {/* Compact thumb-zone bottom navigation bar on browse/detail/farm screens */}
      {showBottomTabs && (
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-0 right-0 z-30 bg-light-surface/95 backdrop-blur-md border-t border-light-outline-variant"
        >
          <div className="max-w-md md:max-w-2xl mx-auto grid grid-cols-4 h-16 px-2">
            <button
              type="button"
              onClick={() => navigate('chat')}
              className="flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {copy.navAdvisor}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('results')}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                screen === 'results' || screen === 'detail'
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <Compass className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {copy.navOptions}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('checkin')}
              className="flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {copy.navCheckIn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('my-farm')}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                screen === 'my-farm'
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <Tractor className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {copy.navMyFarm}
              </span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
