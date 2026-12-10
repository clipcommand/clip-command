import React, { useMemo, useState } from 'react';
import type { BusinessDivision, FinancialRecord, PaymentStatus } from './FinancialCentre';

export type VideoStatus =
  | 'Draft'
  | 'Ready'
  | 'Awaiting approval'
  | 'Scheduled'
  | 'Published'
  | 'Rejected'
  | 'Archived';

export type CampaignPaymentStatus =
  | 'Pending'
  | 'Submitted'
  | 'Under review'
  | 'Approved'
  | 'Rejected'
  | 'Processing'
  | 'Paid';

export type CreatorPlatform = 'TikTok' | 'YouTube Shorts' | 'Instagram Reels';

export interface CreatorVideoItem {
  id: string;
  title: string;
  originalSource: string;
  campaignName: string;
  platform: CreatorPlatform;
  caption: string;
  hashtags: string;
  description: string;
  thumbnailRef: string;
  status: VideoStatus;
  publishDate: string;
  videoUrl: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  earningsMyr: number;
}

export interface ContentCampaignItem {
  id: string;
  name: string;
  platform: string;
  url: string;
  requirements: string;
  approvedContentNotes: string;
  deadline: string;
  requiredClips: number;
  completedClips: number;
  performanceRequirements: string;
  paymentTerms: string;
  paymentAmountMyr: number;
  paymentStatus: CampaignPaymentStatus;
}

interface CreatorCommandProps {
  onAddFinancialRecord: (record: FinancialRecord) => void;
  darkMode: boolean;
}

const INITIAL_VIDEOS: CreatorVideoItem[] = [
  {
    id: 'VID-001',
    title: '3-Second Hook: Why Most Short Clips Die at 1.5s',
    originalSource: 'Podcast Cut #12',
    campaignName: 'Creator Hook Sprint',
    platform: 'TikTok',
    caption: 'Stop burying the payoff in the first 3 seconds.',
    hashtags: '#videoediting #contentcreator #shortform',
    description: 'Pacing breakdown and clean vertical cut export.',
    thumbnailRef: 'thumb-hook-01.png',
    status: 'Published',
    publishDate: '2026-12-05',
    videoUrl: 'https://www.tiktok.com/',
    views: 18400,
    likes: 1420,
    comments: 84,
    shares: 195,
    earningsMyr: 140.0,
  },
  {
    id: 'VID-002',
    title: 'Desk Setup Upgrade Clip for Vertical Shorts',
    originalSource: 'Studio B-Roll 04',
    campaignName: 'Affiliate Clip Push',
    platform: 'YouTube Shorts',
    caption: 'Clean workspace lighting on a tight budget.',
    hashtags: '#youtubeshorts #desksetup #creator',
    description: 'Short vertical highlight cut for Shorts testing.',
    thumbnailRef: 'thumb-shorts-02.png',
    status: 'Scheduled',
    publishDate: '2026-12-12',
    videoUrl: 'https://www.youtube.com/shorts',
    views: 4200,
    likes: 310,
    comments: 19,
    shares: 28,
    earningsMyr: 0,
  },
];

const INITIAL_CAMPAIGNS: ContentCampaignItem[] = [
  {
    id: 'CMP-001',
    name: 'Content Rewards Clipping Challenge — Dec',
    platform: 'Whop / Content Rewards',
    url: 'https://whop.com',
    requirements: '9:16 vertical, burned-in captions, no watermarks',
    approvedContentNotes: 'Approved creator source pack + brand safe b-roll',
    deadline: '2026-12-20',
    requiredClips: 10,
    completedClips: 6,
    performanceRequirements: 'Minimum 10k views per qualifying clip',
    paymentTerms: 'Per 1k / milestone payout after review',
    paymentAmountMyr: 640.0,
    paymentStatus: 'Approved',
  },
  {
    id: 'CMP-002',
    name: 'Short-Form Affiliate Product Showcase',
    platform: 'TikTok Affiliate',
    url: 'https://www.tiktok.com',
    requirements: 'Show product in use within first 4 seconds',
    approvedContentNotes: 'Use honest usage demo; disclose affiliate link',
    deadline: '2026-12-28',
    requiredClips: 6,
    completedClips: 2,
    performanceRequirements: 'Click-through + conversion tracking',
    paymentTerms: 'Commission % on confirmed sales',
    paymentAmountMyr: 285.5,
    paymentStatus: 'Pending',
  },
];

const CREATOR_INCOME_CATEGORIES = [
  'Content Rewards',
  'TikTok',
  'YouTube',
  'Affiliate commissions',
  'Sponsorships',
  'Brand deals',
  'Other creator income',
] as const;

function formatMyr(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const CreatorCommand: React.FC<CreatorCommandProps> = ({
  onAddFinancialRecord,
  darkMode,
}) => {
  const [videos, setVideos] = useState<CreatorVideoItem[]>(INITIAL_VIDEOS);
  const [campaigns, setCampaigns] = useState<ContentCampaignItem[]>(INITIAL_CAMPAIGNS);

  const [videoSearch, setVideoSearch] = useState('');
  const [videoStatusFilter, setVideoStatusFilter] = useState<'all' | VideoStatus>('all');
  const [videoPlatformFilter, setVideoPlatformFilter] = useState<'all' | CreatorPlatform>('all');

  // New Video Form State
  const [title, setTitle] = useState('');
  const [originalSource, setOriginalSource] = useState('');
  const [campaignName, setCampaignName] = useState('Content Rewards Clipping Challenge — Dec');
  const [platform, setPlatform] = useState<CreatorPlatform>('TikTok');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('#clipping #contentcreator #myr');
  const [description, setDescription] = useState('');
  const [thumbnailRef, setThumbnailRef] = useState('');
  const [status, setStatus] = useState<VideoStatus>('Draft');
  const [publishDate, setPublishDate] = useState('2026-12-12');
  const [videoUrl, setVideoUrl] = useState('');
  const [earningsMyr, setEarningsMyr] = useState('0');

  // New Campaign Form State
  const [campName, setCampName] = useState('');
  const [campPlatform, setCampPlatform] = useState('Content Rewards');
  const [campUrl, setCampUrl] = useState('');
  const [campRequirements, setCampRequirements] = useState('');
  const [campDeadline, setCampDeadline] = useState('2026-12-25');
  const [campRequiredClips, setCampRequiredClips] = useState('5');
  const [campCompletedClips, setCampCompletedClips] = useState('0');
  const [campPaymentTerms, setCampPaymentTerms] = useState('Milestone / CPM review');
  const [campPaymentAmount, setCampPaymentAmount] = useState('0');
  const [campPaymentStatus, setCampPaymentStatus] = useState<CampaignPaymentStatus>('Pending');

  // Creator Income Log State
  const [incomeCategory, setIncomeCategory] = useState<string>(CREATOR_INCOME_CATEGORIES[0]);
  const [incomeDescription, setIncomeDescription] = useState('');
  const [incomeAmountMyr, setIncomeAmountMyr] = useState('');
  const [incomeStatus, setIncomeStatus] = useState<PaymentStatus>('Pending');
  const [incomeFeedback, setIncomeFeedback] = useState('');

  // API / Account Connection State (Honest RM0 status)
  const [tiktokConnected, setTiktokConnected] = useState(false);
  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [connectionNotice, setConnectionNotice] = useState('');

  const cardClass = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const boxClass = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputClass = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-white border-slate-300 text-slate-900';
  const mutedClass = darkMode ? 'text-slate-400' : 'text-slate-600';

  function handleCreateVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedEarnings = parseFloat(earningsMyr);

    const nextVideo: CreatorVideoItem = {
      id: `VID-${String(videos.length + 1).padStart(3, '0')}`,
      title: title.trim(),
      originalSource: originalSource.trim() || 'Manual Cut',
      campaignName: campaignName.trim() || 'General Clip',
      platform,
      caption: caption.trim() || title.trim(),
      hashtags: hashtags.trim(),
      description: description.trim(),
      thumbnailRef: thumbnailRef.trim() || 'pending-thumbnail.png',
      status,
      publishDate,
      videoUrl: videoUrl.trim() || 'Pending upload URL',
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      earningsMyr: Number.isNaN(parsedEarnings) || parsedEarnings < 0 ? 0 : parsedEarnings,
    };

    setVideos((prev) => [nextVideo, ...prev]);
    setTitle('');
    setOriginalSource('');
    setCaption('');
    setDescription('');
    setThumbnailRef('');
    setVideoUrl('');
    setEarningsMyr('0');
  }

  function handleUpdateVideoStatus(id: string, nextStatus: VideoStatus) {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: nextStatus } : v))
    );
  }

  function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    if (!campName.trim()) return;
    const reqClips = Math.max(1, parseInt(campRequiredClips, 10) || 1);
    const compClips = Math.max(0, parseInt(campCompletedClips, 10) || 0);
    const amt = Math.max(0, parseFloat(campPaymentAmount) || 0);

    const newCamp: ContentCampaignItem = {
      id: `CMP-${String(campaigns.length + 1).padStart(3, '0')}`,
      name: campName.trim(),
      platform: campPlatform.trim() || 'Content Rewards',
      url: campUrl.trim() || 'https://whop.com',
      requirements: campRequirements.trim() || 'Follow brief guidelines',
      approvedContentNotes: 'Verified against campaign brief',
      deadline: campDeadline,
      requiredClips: reqClips,
      completedClips: compClips,
      performanceRequirements: 'Tracked per campaign terms',
      paymentTerms: campPaymentTerms.trim() || 'Standard campaign payout',
      paymentAmountMyr: amt,
      paymentStatus: campPaymentStatus,
    };

    setCampaigns((prev) => [newCamp, ...prev]);
    setCampName('');
    setCampUrl('');
    setCampRequirements('');
    setCampPaymentAmount('0');
  }

  function handleIncrementClip(id: string) {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, completedClips: Math.min(c.requiredClips, c.completedClips + 1) }
          : c
      )
    );
  }

  function handleUpdateCampaignPaymentStatus(id: string, nextStatus: CampaignPaymentStatus) {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, paymentStatus: nextStatus } : c))
    );
  }

  function handleLogCreatorIncome(e: React.FormEvent) {
    e.preventDefault();
    const numeric = parseFloat(incomeAmountMyr);
    if (!incomeDescription.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    const record: FinancialRecord = {
      id: `FIN-CR-${Date.now().toString().slice(-4)}`,
      entryType: 'income',
      division: 'creator' as BusinessDivision,
      category: incomeCategory,
      sourcePlatform: incomeCategory,
      referenceCode: `CR-${Date.now().toString().slice(-4)}`,
      description: incomeDescription.trim(),
      originalCurrency: 'MYR',
      originalAmount: Number(numeric.toFixed(2)),
      exchangeRateToMyr: 1.0,
      myrAmount: Number(numeric.toFixed(2)),
      paymentStatus: incomeStatus,
      transactionDate: '2026-12-11',
      actualPaymentDate: incomeStatus === 'Paid' ? '2026-12-11' : undefined,
    };

    onAddFinancialRecord(record);
    setIncomeDescription('');
    setIncomeAmountMyr('');
    setIncomeFeedback(`Logged ${formatMyr(record.myrAmount)} (${record.paymentStatus}) to Financial Centre.`);
  }

  function handleTogglePlatformIntegration(target: 'tiktok' | 'youtube') {
    if (target === 'tiktok') {
      const next = !tiktokConnected;
      setTiktokConnected(next);
      setConnectionNotice(
        next
          ? 'TikTok integration marked as awaiting API keys/approval in this RM0 build. Direct auto-posting is not active until official TikTok API permissions are configured; use the manual publishing steps below.'
          : 'TikTok connection state reset to not connected.'
      );
    } else {
      const next = !youtubeConnected;
      setYoutubeConnected(next);
      setConnectionNotice(
        next
          ? 'YouTube Shorts integration marked as awaiting Google OAuth/API credentials in this RM0 build. Direct upload is not active until configured; use the manual Shorts upload steps below.'
          : 'YouTube Shorts connection state reset to not connected.'
      );
    }
  }

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      if (videoStatusFilter !== 'all' && v.status !== videoStatusFilter) return false;
      if (videoPlatformFilter !== 'all' && v.platform !== videoPlatformFilter) return false;
      if (videoSearch.trim()) {
        const q = videoSearch.toLowerCase();
        return (
          v.title.toLowerCase().includes(q) ||
          v.campaignName.toLowerCase().includes(q) ||
          v.hashtags.toLowerCase().includes(q) ||
          v.originalSource.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [videos, videoSearch, videoStatusFilter, videoPlatformFilter]);

  const creatorStats = useMemo(() => {
    const totalViews = videos.reduce((acc, v) => acc + v.views, 0);
    const totalVideoEarnings = videos.reduce((acc, v) => acc + v.earningsMyr, 0);
    const paidCampaignEarnings = campaigns
      .filter((c) => c.paymentStatus === 'Paid')
      .reduce((acc, c) => acc + c.paymentAmountMyr, 0);
    const pendingCampaignEarnings = campaigns
      .filter((c) => c.paymentStatus !== 'Paid' && c.paymentStatus !== 'Rejected')
      .reduce((acc, c) => acc + c.paymentAmountMyr, 0);

    return {
      totalViews,
      totalVideoEarnings,
      paidCampaignEarnings,
      pendingCampaignEarnings,
    };
  }, [videos, campaigns]);

  return (
    <div className="space-y-5">
      {/* Creator Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Videos Tracked</p>
          <p className="mt-1 text-lg font-bold">{videos.length}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>
            {creatorStats.totalViews.toLocaleString()} total views
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Active Campaigns</p>
          <p className="mt-1 text-lg font-bold">{campaigns.length}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Content Rewards &amp; briefs</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Campaign Paid (MYR)</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">
            {formatMyr(creatorStats.paidCampaignEarnings)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Marked Paid</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Campaign Pending (MYR)</p>
          <p className="mt-1 text-lg font-bold text-amber-400">
            {formatMyr(creatorStats.pendingCampaignEarnings)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Awaiting approval / payout</p>
        </div>
      </section>

      {/* 4.2 & 4.3 TikTok + YouTube Shorts Integration Status & Manual Fallback */}
      <section className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">
              TikTok &amp; YouTube Shorts Integration Architecture (RM0 Safe Mode)
            </h2>
            <p className={`text-xs ${mutedClass}`}>
              Direct automated posting is not active until official API credentials &amp; app review
              permissions are configured. Never enter social passwords here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleTogglePlatformIntegration('tiktok')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${inputClass}`}
            >
              TikTok API: {tiktokConnected ? 'Pending Setup' : 'Not Connected'}
            </button>
            <button
              type="button"
              onClick={() => handleTogglePlatformIntegration('youtube')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${inputClass}`}
            >
              YouTube Shorts API: {youtubeConnected ? 'Pending Setup' : 'Not Connected'}
            </button>
          </div>
        </div>

        {connectionNotice && (
          <div className={`rounded-lg border p-3 text-xs text-amber-300 ${boxClass}`}>
            {connectionNotice}
          </div>
        )}

        <div className={`rounded-lg border p-3 text-xs space-y-1 ${boxClass}`}>
          <p className="font-semibold">Manual Publishing Fallback (Works Today at RM0):</p>
          <p className={mutedClass}>
            1. Export your edited 9:16 video on iPhone and log its metadata in Video Management below.
          </p>
          <p className={mutedClass}>
            2. Copy the caption &amp; hashtags, open TikTok / YouTube Shorts / Reels manually, upload,
            and paste the live Video URL back into your record.
          </p>
        </div>
      </section>

      {/* 4.1 Video Management */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateVideo} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Add Edited Video Record</h3>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Video Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Borneo Night Clip #3 — Hook Cut"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Original Video Source</label>
              <input
                type="text"
                value={originalSource}
                onChange={(e) => setOriginalSource(e.target.value)}
                placeholder="Source stream / raw file"
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Campaign Association</label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as CreatorPlatform)}
                className={`w-full rounded-lg border px-2 py-2 text-xs ${inputClass}`}
              >
                <option value="TikTok">TikTok</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="Instagram Reels">Instagram Reels</option>
              </select>
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VideoStatus)}
                className={`w-full rounded-lg border px-2 py-2 text-xs ${inputClass}`}
              >
                <option value="Draft">Draft</option>
                <option value="Ready">Ready</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Published">Published</option>
                <option value="Rejected">Rejected</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Publish Date</label>
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className={`w-full rounded-lg border px-2 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Caption</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Hook / caption text"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Hashtags</label>
              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Earnings (RM)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={earningsMyr}
                onChange={(e) => setEarningsMyr(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Thumbnail Note / Ref</label>
              <input
                type="text"
                value={thumbnailRef}
                onChange={(e) => setThumbnailRef(e.target.value)}
                placeholder="thumb-03.jpg"
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Video URL</label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://..."
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Description / Notes</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cut notes, audio cue, or campaign notes"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Save Video Record
          </button>
        </form>

        {/* Video Queue + Search & Filter */}
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Video Library ({filteredVideos.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              <select
                value={videoPlatformFilter}
                onChange={(e) => setVideoPlatformFilter(e.target.value as 'all' | CreatorPlatform)}
                className={`rounded-md border px-2 py-1 text-xs ${inputClass}`}
              >
                <option value="all">All Platforms</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="Instagram Reels">Instagram Reels</option>
              </select>
              <select
                value={videoStatusFilter}
                onChange={(e) => setVideoStatusFilter(e.target.value as 'all' | VideoStatus)}
                className={`rounded-md border px-2 py-1 text-xs ${inputClass}`}
              >
                <option value="all">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Ready">Ready</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Published">Published</option>
                <option value="Rejected">Rejected</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <input
            type="text"
            value={videoSearch}
            onChange={(e) => setVideoSearch(e.target.value)}
            placeholder="Search title, campaign, source, or #hashtags..."
            className={`w-full rounded-lg border px-3 py-1.5 text-xs ${inputClass}`}
          />

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredVideos.map((vid) => (
              <div key={vid.id} className={`rounded-lg border p-3 text-xs space-y-2 ${boxClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{vid.title}</p>
                    <p className={mutedClass}>
                      {vid.platform} · {vid.campaignName} · {vid.publishDate}
                    </p>
                  </div>
                  <select
                    value={vid.status}
                    onChange={(e) => handleUpdateVideoStatus(vid.id, e.target.value as VideoStatus)}
                    aria-label={`Status for ${vid.title}`}
                    className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Ready">Ready</option>
                    <option value="Awaiting approval">Awaiting approval</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Published">Published</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <p className={mutedClass}>
                  Caption: {vid.caption} · {vid.hashtags}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
                  <span className={mutedClass}>
                    Views: {vid.views.toLocaleString()} · Likes: {vid.likes.toLocaleString()} ·
                    Comments: {vid.comments} · Shares: {vid.shares}
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {formatMyr(vid.earningsMyr)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4.4 Content Rewards Campaign Manager + 4.5 Creator Income Bridge */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Content Rewards Campaign Manager</h3>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {campaigns.map((camp) => (
              <div key={camp.id} className={`rounded-lg border p-3 text-xs space-y-2 ${boxClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{camp.name}</p>
                    <p className={mutedClass}>
                      {camp.platform} · Due: {camp.deadline} · {camp.paymentTerms}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-400">
                    {formatMyr(camp.paymentAmountMyr)}
                  </span>
                </div>

                <p className={mutedClass}>
                  Brief: {camp.requirements} · Goal: {camp.performanceRequirements}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      Clips: {camp.completedClips}/{camp.requiredClips}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleIncrementClip(camp.id)}
                      className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-400"
                    >
                      +1 Clip
                    </button>
                  </div>

                  <select
                    value={camp.paymentStatus}
                    onChange={(e) =>
                      handleUpdateCampaignPaymentStatus(
                        camp.id,
                        e.target.value as CampaignPaymentStatus
                      )
                    }
                    aria-label={`Payment status for ${camp.name}`}
                    className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Under review">Under review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Processing">Processing</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCampaign} className="space-y-2 pt-2 border-t border-slate-800/60">
            <p className="text-xs font-semibold">New Campaign</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={campName}
                onChange={(e) => setCampName(e.target.value)}
                placeholder="Campaign name"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="text"
                value={campPlatform}
                onChange={(e) => setCampPlatform(e.target.value)}
                placeholder="Whop / TikTok / Brief"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={campRequiredClips}
                onChange={(e) => setCampRequiredClips(e.target.value)}
                placeholder="Req clips"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="number"
                step="0.01"
                min="0"
                value={campPaymentAmount}
                onChange={(e) => setCampPaymentAmount(e.target.value)}
                placeholder="Payout RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="date"
                value={campDeadline}
                onChange={(e) => setCampDeadline(e.target.value)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
            </div>
            <input
              type="text"
              value={campRequirements}
              onChange={(e) => setCampRequirements(e.target.value)}
              placeholder="Campaign requirements & rules"
              className={`w-full rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
            />
            <select
              value={campPaymentStatus}
              onChange={(e) => setCampPaymentStatus(e.target.value as CampaignPaymentStatus)}
              className={`w-full rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
            >
              <option value="Pending">Pending</option>
              <option value="Submitted">Submitted</option>
              <option value="Under review">Under review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Processing">Processing</option>
              <option value="Paid">Paid</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950"
            >
              Add Campaign
            </button>
          </form>
        </div>

        {/* 4.5 Creator Income Entry -> Financial Centre */}
        <form onSubmit={handleLogCreatorIncome} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Log Creator Income to Financial Centre (MYR)</h3>
          <p className={`text-xs ${mutedClass}`}>
            Sends creator earnings straight into your shared Financial Centre ledger. Pending entries
            stay separate from received cash until marked Paid.
          </p>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Creator Income Category</label>
            <select
              value={incomeCategory}
              onChange={(e) => setIncomeCategory(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            >
              {CREATOR_INCOME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Description</label>
            <input
              type="text"
              value={incomeDescription}
              onChange={(e) => setIncomeDescription(e.target.value)}
              placeholder="e.g., Content Rewards batch payout or affiliate commission"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Amount (RM)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={incomeAmountMyr}
                onChange={(e) => setIncomeAmountMyr(e.target.value)}
                placeholder="250.00"
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Payment Status</label>
              <select
                value={incomeStatus}
                onChange={(e) => setIncomeStatus(e.target.value as PaymentStatus)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Processing">Processing</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Send to Financial Centre
          </button>

          {incomeFeedback && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
              {incomeFeedback}
            </p>
          )}
        </form>
      </section>
    </div>
  );
};
