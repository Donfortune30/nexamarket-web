'use client';

export default function LogoutButton() {
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.assign('/');
  }
  return <button className="logout-button" onClick={logout}>Sign out</button>;
}
