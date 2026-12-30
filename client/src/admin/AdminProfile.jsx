import React, { useState } from 'react';
import { FileText, Save, Trash2, Upload, UserCheck } from 'lucide-react';
import { api } from '../api.js';

export default function AdminProfile({ data, setData, onActionToast }) {
  const [saving, setSaving] = useState(false);
  const [fileError, setFileError] = useState('');

  const profile = data?.profile || {};

  function updateField(key, value) {
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [key]: value,
      },
    }));
  }

  function handleResumeUpload(e) {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setFileError('Please upload a PDF file (.pdf).');
      return;
    }

    if (file.size > 3.5 * 1024 * 1024) {
      setFileError('PDF must be under 3.5 MB (or paste a Google Drive / hosted URL below).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          resumeName: file.name,
          resumeData: String(reader.result || ''),
        },
      }));
      onActionToast?.(`Loaded ${file.name} — click Save Profile & Resume to publish`);
    };
    reader.readAsDataURL(file);
  }

  function clearUploadedResume() {
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        resumeName: '',
        resumeData: '',
      },
    }));
    onActionToast?.('Removed uploaded PDF resume');
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Profile & Resume saved to MongoDB');
    } catch (err) {
      onActionToast?.(`Save note: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">IDENTITY &amp; CV</span>
          <h1>Profile &amp; Resume</h1>
        </div>
        <button
          type="button"
          className="adm-btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={14} />
          <span>{saving ? 'Saving…' : 'Save Profile & Resume'}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="adm-grid-12">
        {/* Profile Details */}
        <article className="adm-card adm-col-7">
          <div className="adm-card-head">
            <div className="adm-ai-title">
              <UserCheck size={16} className="adm-indigo" />
              <h2>Public Profile Details</h2>
            </div>
            <span className="adm-mono adm-muted">SYNCED TO /</span>
          </div>

          <div className="adm-form">
            <div className="adm-form-2">
              <label>
                <span>Full Name</span>
                <input
                  type="text"
                  value={profile.name || ''}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Ishwar Saw"
                />
              </label>
              <label>
                <span>Location</span>
                <input
                  type="text"
                  value={profile.location || ''}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="Ranchi, Jharkhand, India"
                />
              </label>
            </div>

            <label>
              <span>Hero Subline / Headline</span>
              <input
                type="text"
                value={profile.headline || ''}
                onChange={(e) => updateField('headline', e.target.value)}
                placeholder="Engineering full-stack systems, applied AI, and safety automation."
              />
            </label>

            <label>
              <span>About / Career Objective</span>
              <textarea
                rows={4}
                value={profile.about || ''}
                onChange={(e) => updateField('about', e.target.value)}
                placeholder="Write your engineering narrative..."
              />
            </label>

            <div className="adm-form-2">
              <label>
                <span>Contact Email</span>
                <input
                  type="email"
                  value={profile.email || ''}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@domain.com"
                />
              </label>
              <label>
                <span>LinkedIn URL</span>
                <input
                  type="url"
                  value={profile.linkedin || ''}
                  onChange={(e) => updateField('linkedin', e.target.value)}
                  placeholder="https://www.linkedin.com/in/..."
                />
              </label>
            </div>

            <label>
              <span>GitHub URL</span>
              <input
                type="url"
                value={profile.github || ''}
                onChange={(e) => updateField('github', e.target.value)}
                placeholder="https://github.com/..."
              />
            </label>
          </div>
        </article>

        {/* Resume Manager */}
        <article className="adm-card adm-col-5">
          <div className="adm-card-head">
            <div className="adm-ai-title">
              <FileText size={16} className="adm-indigo" />
              <h2>Resume Manager</h2>
            </div>
            <span className="adm-mono adm-muted">PDF / URL</span>
          </div>

          <div className="adm-form">
            <p className="adm-muted" style={{ margin: 0 }}>
              Upload a PDF resume directly or paste an external link (Google Drive / hosted PDF).
              You can swap or replace it anytime.
            </p>

            <label className="adm-upload-box">
              <Upload size={18} className="adm-indigo" />
              <span>
                {profile.resumeName
                  ? `Uploaded: ${profile.resumeName}`
                  : 'Click to upload Resume (.pdf, max 3.5 MB)'}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleResumeUpload}
                style={{ display: 'none' }}
              />
            </label>

            {fileError && <p className="adm-error">{fileError}</p>}

            {profile.resumeData && (
              <div className="adm-list-row">
                <div>
                  <strong>{profile.resumeName || 'Resume.pdf'}</strong>
                  <span className="adm-emerald">Active PDF attached</span>
                </div>
                <div className="adm-toolbar">
                  <a
                    href={profile.resumeData}
                    download={profile.resumeName || 'Ishwar_Saw_Resume.pdf'}
                    className="adm-btn-outline"
                  >
                    Preview
                  </a>
                  <button
                    type="button"
                    className="adm-icon-btn"
                    title="Remove uploaded PDF"
                    onClick={clearUploadedResume}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )}

            <label>
              <span>Or External Resume URL (Fallback)</span>
              <input
                type="url"
                value={profile.resumeUrl || ''}
                onChange={(e) => updateField('resumeUrl', e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
              />
            </label>

            <button type="submit" className="adm-btn-primary" disabled={saving}>
              <Save size={14} />
              <span>{saving ? 'Saving…' : 'Save Profile & Resume'}</span>
            </button>
          </div>
        </article>
      </form>
    </div>
  );
}
