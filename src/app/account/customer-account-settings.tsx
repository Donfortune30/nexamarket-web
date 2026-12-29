'use client';
import Image from 'next/image';
import './customer-account-settings.css';
import { ChangeEvent, FormEvent, useState } from 'react';

type Props = { firstName: string; lastName: string; avatarUrl?: string | null };

export default function CustomerAccountSettings({ firstName, lastName, avatarUrl: initialAvatarUrl }: Props) {
  const [profile, setProfile] = useState({ firstName, lastName });
  const [photoUrl, setPhotoUrl] = useState(initialAvatarUrl ?? '');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(''); setNotice('');
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      setError('Choose a JPG, PNG, WebP or AVIF image.'); event.target.value = ''; return;
    }
    if (file.size < 1 || file.size > 5 * 1024 * 1024) {
      setError('Your profile photo must be 5 MB or smaller.'); event.target.value = ''; return;
    }
    setPhotoBusy(true);
    try {
      const signingResponse = await fetch('/api/profile/avatar-upload', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      const signing = await signingResponse.json();
      if (!signingResponse.ok) throw new Error(signing.message || 'Unable to prepare your profile photo.');
      const uploadResponse = await fetch(signing.signedUrl, {
        method: 'PUT', headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: file,
      });
      if (!uploadResponse.ok) throw new Error('Your photo could not be uploaded. Please try again.');
      const saveResponse = await fetch('/api/users/me', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, avatarUrl: signing.publicUrl }),
      });
      const saved = await saveResponse.json();
      if (!saveResponse.ok) throw new Error(saved.message || 'The photo uploaded but could not be saved to your profile.');
      setPhotoUrl(signing.publicUrl);
      setNotice('Your profile photo has been updated.');
    } catch (x) {
      setError(x instanceof Error ? x.message : 'Unable to upload your profile photo.');
    } finally {
      setPhotoBusy(false);
      event.target.value = '';
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const r = await fetch('/api/users/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Unable to update profile.');
      setNotice('Your profile has been updated.');
    } catch (x) {
      setError(x instanceof Error ? x.message : 'Unable to update profile.');
    } finally { setBusy(false); }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    if (password.newPassword !== password.confirmPassword) {
      setError('The new passwords do not match.'); setBusy(false); return;
    }
    try {
      const r = await fetch('/api/auth/password', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: password.currentPassword, newPassword: password.newPassword }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Unable to update password.');
      setNotice(d.message || 'Password updated. Please sign in again.');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      window.setTimeout(() => window.location.assign('/login'), 1200);
    } catch (x) {
      setError(x instanceof Error ? x.message : 'Unable to update password.');
    } finally { setBusy(false); }
  }

  return (
    <section className="customer-account-settings" aria-labelledby="account-settings-title">
      <div className="customer-account-settings-heading">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h2 id="account-settings-title">Profile &amp; security</h2>
          <p>Keep your personal details up to date and protect access to your account.</p>
        </div>
      </div>

      <div className="customer-profile-photo-card">
        <div className="customer-profile-photo-preview">
          {photoUrl ? <Image src={photoUrl} alt="Your profile" width={96} height={96} unoptimized /> : <span>{(profile.firstName[0] || 'N').toUpperCase()}{(profile.lastName[0] || '').toUpperCase()}</span>}
        </div>
        <div className="customer-profile-photo-copy">
          <p className="eyebrow">PROFILE PHOTO</p>
          <h3>Your photo</h3>
          <p>Use a clear JPG, PNG, WebP or AVIF image. Maximum file size: 5 MB.</p>
          <label className="customer-profile-photo-upload">
            {photoBusy ? 'Uploading…' : photoUrl ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadPhoto} disabled={photoBusy} />
          </label>
        </div>
      </div>

      <div className="customer-account-settings-grid">
        <form className="customer-account-settings-card" onSubmit={saveProfile}>
          <div className="customer-account-settings-card-heading">
            <span className="customer-account-settings-icon" aria-hidden="true">◎</span>
            <div><p className="eyebrow">PERSONAL INFORMATION</p><h3>Edit profile</h3></div>
          </div>
          <p className="customer-account-settings-description">Update the details used for your NexaMarket account.</p>
          <label htmlFor="customer-first-name">First name</label>
          <input id="customer-first-name" required maxLength={80} value={profile.firstName} onChange={e => setProfile(v => ({ ...v, firstName: e.target.value }))} />
          <label htmlFor="customer-last-name">Last name</label>
          <input id="customer-last-name" required maxLength={80} value={profile.lastName} onChange={e => setProfile(v => ({ ...v, lastName: e.target.value }))} />
          <button className="customer-account-settings-submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>

        <form className="customer-account-settings-card" onSubmit={changePassword}>
          <div className="customer-account-settings-card-heading">
            <span className="customer-account-settings-icon customer-account-settings-icon-secure" aria-hidden="true">⌑</span>
            <div><p className="eyebrow">ACCOUNT SECURITY</p><h3>Change password</h3></div>
          </div>
          <p className="customer-account-settings-description">Choose a strong password that you do not use on other websites.</p>
          <label htmlFor="customer-current-password">Current password</label>
          <input id="customer-current-password" type="password" required autoComplete="current-password" value={password.currentPassword} onChange={e => setPassword(v => ({ ...v, currentPassword: e.target.value }))} />
          <label htmlFor="customer-new-password">New password</label>
          <input id="customer-new-password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={password.newPassword} onChange={e => setPassword(v => ({ ...v, newPassword: e.target.value }))} />
          <label htmlFor="customer-confirm-password">Confirm new password</label>
          <input id="customer-confirm-password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={password.confirmPassword} onChange={e => setPassword(v => ({ ...v, confirmPassword: e.target.value }))} />
          <p className="customer-account-settings-hint">Use at least 12 characters. Changing your password signs out other active sessions.</p>
          <button className="customer-account-settings-submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
      </div>
      {error && <p className="customer-account-settings-message customer-account-settings-error" role="alert">{error}</p>}
      {notice && <p className="customer-account-settings-message customer-account-settings-success" role="status">{notice}</p>}
    </section>
  );
}
