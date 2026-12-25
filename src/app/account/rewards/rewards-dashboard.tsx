'use client';

import { useState } from 'react';

type RewardEntry = { id: string; pointsDelta: number; entryType: string; description: string; createdAt: string };
type Rewards = {
  referralCode: string; referralLink: string; pointsBalance: number; rewardsEnabled: boolean;
  redemptionEnabled: boolean;
  referrals: { id: string; firstName: string; lastName: string; createdAt: string; status: string }[];
  entries: RewardEntry[];
};

export default function RewardsDashboard({ rewards }: { rewards: Rewards }) {
  const [copied, setCopied] = useState(false);
  const shareLink = typeof window === 'undefined' ? rewards.referralLink : `${window.location.origin}${rewards.referralLink}`;
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  }
  return <>
    <div className="rewards-summary-grid">
      <article className="rewards-balance-card">
        <span className="rewards-card-label">AVAILABLE POINTS</span>
        <strong>{rewards.pointsBalance.toLocaleString()}</strong>
        <span className="rewards-card-foot">Points earned from completed shopping</span>
      </article>
      <article className="rewards-program-card">
        <span className="rewards-card-label">REWARDS PROGRAM</span>
        <strong>{rewards.rewardsEnabled ? 'Active' : 'Coming soon'}</strong>
        <span className="rewards-card-foot">{rewards.rewardsEnabled ? 'Your eligible orders can earn points.' : 'Your referral code is ready. Points earning will begin when the program is activated.'}</span>
      </article>
    </div>
    <section className="rewards-panel">
      <div className="rewards-panel-heading"><div><p className="eyebrow">INVITE FRIENDS</p><h2>Your referral code</h2></div><span className="rewards-referral-icon" aria-hidden="true">↗</span></div>
      <p>Share your personal code with friends. They can enter it when creating a NexaMarket customer account.</p>
      <div className="rewards-code-row"><strong>{rewards.referralCode}</strong><button type="button" onClick={() => copy(rewards.referralCode)}>Copy code</button></div>
      <div className="rewards-share-row"><span>{shareLink}</span><button type="button" onClick={() => copy(shareLink)}>Copy invite link</button></div>
      {copied && <p className="rewards-copied" role="status">Copied to clipboard.</p>}
    </section>
    <section className="rewards-panel">
      <div className="rewards-panel-heading"><div><p className="eyebrow">YOUR INVITATIONS</p><h2>Friends you invited</h2></div><strong className="rewards-count">{rewards.referrals.length}</strong></div>
      {rewards.referrals.length ? <div className="rewards-referrals">{rewards.referrals.map(friend => <div className="rewards-referral-row" key={friend.id}><span className="rewards-avatar">{friend.firstName.slice(0,1).toUpperCase()}</span><div><strong>{friend.firstName} {friend.lastName}</strong><small>Joined {new Date(friend.createdAt).toLocaleDateString()}</small></div><span className={friend.status === 'REWARDED' ? 'rewards-status rewards-status-done' : 'rewards-status'}>{friend.status === 'REWARDED' ? 'Reward earned' : 'Awaiting qualifying order'}</span></div>)}</div> : <p className="rewards-empty">No invitations yet. Share your code to invite your first friend.</p>}
    </section>
    <section className="rewards-panel">
      <div className="rewards-panel-heading"><div><p className="eyebrow">POINTS ACTIVITY</p><h2>Rewards history</h2></div></div>
      {rewards.entries.length ? <div className="rewards-history">{rewards.entries.map(entry => <div className="rewards-history-row" key={entry.id}><div><strong>{entry.entryType.replaceAll('_',' ')}</strong><small>{entry.description}</small><small>{new Date(entry.createdAt).toLocaleString()}</small></div><strong className={entry.pointsDelta >= 0 ? 'rewards-points-positive' : 'rewards-points-negative'}>{entry.pointsDelta > 0 ? '+' : ''}{entry.pointsDelta.toLocaleString()} pts</strong></div>)}</div> : <p className="rewards-empty">Your points activity will appear here after an eligible order or referral reward.</p>}
      {rewards.redemptionEnabled && <p className="rewards-note">Points redemption is enabled. Checkout will show eligible points when a qualifying order is ready.</p>}
    </section>
    <p className="rewards-terms">Referral rewards are credited only after the invited customer completes a paid order, all seller shipments are marked delivered, delivery is confirmed, and no active return is open. Rewards are subject to NexaMarket programme rules.</p>
  </>;
}
