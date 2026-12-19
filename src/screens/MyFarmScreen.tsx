import { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  Pencil,
  Tractor,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CropIcon, cropBadgeTone } from '../components/CropIcon';
import { getCropById } from '../data/crops';
import { CopyBundle } from '../data/translations';
import { CropOption, FarmProfile, Language, PastRecommendation } from '../types';

interface MyFarmScreenProps {
  copy: CopyBundle;
  language: Language;
  profile: FarmProfile;
  pastRecommendations: PastRecommendation[];
  savedCropIds: CropOption['id'][];
  speakingId: string | null;
  onSpeak: (text: string, id: string) => void;
  onBack: () => void;
  onUpdateField: (field: keyof FarmProfile, value: string) => void;
  onOpenCrop: (cropId: CropOption['id']) => void;
  onDownloadData: () => void;
  onDeleteData: () => void;
}

const FIELD_ORDER: Array<keyof FarmProfile> = [
  'location',
  'landSize',
  'waterSource',
  'budget',
  'goal',
  'currentCrops',
];

const FIELD_SUGGESTIONS: Partial<Record<keyof FarmProfile, string[]>> = {
  landSize: ['Less than 1 acre', '2 acres', '1 to 5 acres', 'More than 5 acres'],
  waterSource: ['Rain only', 'Borehole or well', 'Stream or irrigation'],
  budget: ['Small budget', 'Medium budget', 'Larger budget'],
  goal: ['Cash', 'Family food', 'Both'],
};

export function MyFarmScreen({
  copy,
  language,
  profile,
  pastRecommendations,
  savedCropIds,
  speakingId,
  onSpeak,
  onBack,
  onUpdateField,
  onOpenCrop,
  onDownloadData,
  onDeleteData,
}: MyFarmScreenProps) {
  const [editingField, setEditingField] = useState<keyof FarmProfile | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isSpeaking = speakingId === 'my-farm-details';
  const speechText = `${copy.myFarmTitle}. ${FIELD_ORDER.map(
    (key) => `${copy.fieldLabels[key]}: ${profile[key]}`
  ).join('. ')}`;

  const openEditor = (field: keyof FarmProfile) => {
    setEditingField(field);
    setDraftValue(profile[field]);
    setConfirmDelete(false);
  };

  const handleSave = () => {
    if (editingField && draftValue.trim()) {
      onUpdateField(editingField, draftValue.trim());
    }
    setEditingField(null);
  };

  const handleDownloadClick = () => {
    onDownloadData();
    setConfirmDelete(false);
    setStatusMessage(copy.downloadReady);
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setStatusMessage(copy.deleteConfirmPrompt);
      return;
    }
    onDeleteData();
    setConfirmDelete(false);
    setStatusMessage(copy.deleteDone);
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-6">
      {/* Top Header */}
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.back}
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSpeak(speechText, 'my-farm-details')}
            className={`inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full border font-label text-label-md whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              isSpeaking
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
            }`}
          >
            {isSpeaking ? (
              <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>{isSpeaking ? copy.stopListening : copy.listen}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 shrink-0 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <Tractor className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            {copy.myFarmTitle}
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable List of Saved Details */}
        <section
          aria-labelledby="saved-details-heading"
          className="lg:col-span-7 flex flex-col gap-2.5"
        >
          <h2 id="saved-details-heading" className="font-title text-title-lg text-light-on-surface">
            {copy.savedDetails}
          </h2>

          <div className="rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant divide-y divide-light-outline-variant overflow-hidden">
            {FIELD_ORDER.map((fieldKey) => (
              <div
                key={fieldKey}
                className="px-5 py-4 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {copy.fieldLabels[fieldKey]}
                  </span>
                  <span
                    className={`font-body text-body-md text-light-on-surface ${
                      fieldKey === 'landSize' ? 'tabular-nums' : ''
                    }`}
                  >
                    {profile[fieldKey]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openEditor(fieldKey)}
                  aria-label={`${copy.editPrefix} ${copy.fieldLabels[fieldKey]}`}
                  className="inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-light-surface-container-low text-light-primary transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <Pencil className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Past Recommendations + Your Data */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Past Recommendations List */}
          <section aria-labelledby="past-recs-heading" className="flex flex-col gap-2.5">
            <h2 id="past-recs-heading" className="font-title text-title-lg text-light-on-surface">
              {copy.pastRecommendations}
            </h2>

            <div className="flex flex-col gap-2.5">
              {pastRecommendations.map((item) => {
                const crop = getCropById(item.cropId);
                const isInPlan = savedCropIds.includes(item.cropId);
                return (
                  <button
                    key={item.cropId}
                    type="button"
                    onClick={() => onOpenCrop(item.cropId)}
                    className="w-full min-h-14 rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 text-left transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${cropBadgeTone(
                          item.confidence
                        )}`}
                      >
                        <CropIcon cropId={item.cropId} className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {crop.name[language]}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant truncate">
                          {copy.matchBadges[item.confidence]} · {item.dateLabel[language]}
                          {isInPlan ? ` · ${copy.savedPlanTag}` : ''}
                        </span>
                      </div>
                    </div>
                    <ChevronRight
                      className="w-5 h-5 text-light-on-surface-variant shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Your Data Section */}
          <section aria-labelledby="your-data-heading" className="flex flex-col gap-2.5 pb-6">
            <h2 id="your-data-heading" className="font-title text-title-lg text-light-on-surface">
              {copy.yourData}
            </h2>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownloadClick}
                className="w-full min-h-14 px-6 py-3.5 rounded-full bg-light-surface-container-lowest border-2 border-light-primary text-light-primary font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{copy.downloadData}</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteClick}
                className={`w-full min-h-14 px-6 py-3.5 rounded-full font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-error ${
                  confirmDelete
                    ? 'bg-light-error text-light-on-error ring-2 ring-offset-2 ring-light-error'
                    : 'bg-light-error text-light-on-error hover:bg-light-error/90'
                }`}
              >
                <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{copy.deleteData}</span>
              </button>
            </div>

            {statusMessage && (
              <p
                role="status"
                className="font-body text-body-md text-light-on-surface-variant text-center pt-1"
              >
                {statusMessage}
              </p>
            )}
          </section>
        </div>
      </main>

      {/* Inline Edit Dialog */}
      {editingField && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setEditingField(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-modal-title"
            className="w-full max-w-md rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="edit-modal-title" className="font-title text-title-lg text-light-on-surface">
              {copy.editPrefix} {copy.fieldLabels[editingField]}
            </h2>

            {FIELD_SUGGESTIONS[editingField] && (
              <div className="flex flex-wrap gap-2">
                {FIELD_SUGGESTIONS[editingField]!.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setDraftValue(suggestion)}
                    className={`min-h-10 px-3.5 py-1.5 rounded-full font-label text-label-md border ${
                      draftValue === suggestion
                        ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              autoFocus
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              className="w-full min-h-12 px-4 py-2.5 rounded-xl bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="min-h-12 px-4 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="min-h-12 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                {copy.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
