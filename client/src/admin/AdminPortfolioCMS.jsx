import React, { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../api.js';

export default function AdminPortfolioCMS({ data, setData, onActionToast }) {
  const [tab, setTab] = useState('Skills');
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');

  const skills = data?.skills || [];
  const experience = data?.experience || [];
  const education = data?.education || [];
  const certificates = data?.certificates || [];

  async function saveAll() {
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Portfolio content saved to MongoDB');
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
          <span className="adm-mono adm-muted">FULL CONTENT CONTROL</span>
          <h1>Portfolio CMS</h1>
        </div>
        <button
          type="button"
          className="adm-btn-primary"
          onClick={saveAll}
          disabled={saving}
        >
          <Save size={14} />
          <span>{saving ? 'Saving…' : 'Save All Changes'}</span>
        </button>
      </div>

      <div className="adm-tabs">
        {['Skills', 'Experience', 'Education', 'Certificates'].map((t) => (
          <button
            key={t}
            type="button"
            className={`adm-tab-btn ${tab === t ? 'is-active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* SKILLS */}
      {tab === 'Skills' && (
        <article className="adm-card">
          <div className="adm-card-head">
            <h2>Skills ({skills.length})</h2>
          </div>
          <div className="adm-inline-form" style={{ marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Add new skill (e.g. TypeScript, Docker)…"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn-primary"
              onClick={() => {
                if (!newSkill.trim()) return;
                setData((prev) => ({
                  ...prev,
                  skills: [...(prev.skills || []), newSkill.trim()],
                }));
                setNewSkill('');
              }}
            >
              <Plus size={14} />
              <span>Add Skill</span>
            </button>
          </div>
          <div className="adm-list-stack">
            {skills.map((sk, idx) => (
              <div key={idx} className="adm-list-row">
                <input
                  value={sk}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      skills: prev.skills.map((v, i) => (i === idx ? e.target.value : v)),
                    }))
                  }
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 0,
                    color: 'var(--adm-text)',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  className="adm-icon-btn"
                  title="Remove skill"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      skills: prev.skills.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </article>
      )}

      {/* EXPERIENCE */}
      {tab === 'Experience' && (
        <div className="adm-list-stack">
          <div className="adm-toolbar">
            <button
              type="button"
              className="adm-btn-outline"
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  experience: [
                    ...(prev.experience || []),
                    { role: '', company: '', period: '', mode: '', detail: '' },
                  ],
                }))
              }
            >
              <Plus size={14} />
              <span>Add Experience</span>
            </button>
          </div>
          {experience.map((exp, idx) => (
            <article key={idx} className="adm-card">
              <div className="adm-card-head">
                <span className="adm-mono adm-muted">EXP-0{idx + 1}</span>
                <button
                  type="button"
                  className="adm-btn-ghost"
                  style={{ color: 'var(--adm-rose)' }}
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      experience: prev.experience.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
              <div className="adm-form">
                <div className="adm-form-2">
                  <label>
                    <span>Role</span>
                    <input
                      value={exp.role || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((v, i) =>
                            i === idx ? { ...v, role: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Company / Organization</span>
                    <input
                      value={exp.company || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((v, i) =>
                            i === idx ? { ...v, company: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                </div>
                <div className="adm-form-2">
                  <label>
                    <span>Period</span>
                    <input
                      value={exp.period || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((v, i) =>
                            i === idx ? { ...v, period: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Mode / Location</span>
                    <input
                      value={exp.mode || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          experience: prev.experience.map((v, i) =>
                            i === idx ? { ...v, mode: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                </div>
                <label>
                  <span>Summary / Detail</span>
                  <textarea
                    rows={2}
                    value={exp.detail || ''}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((v, i) =>
                          i === idx ? { ...v, detail: e.target.value } : v
                        ),
                      }))
                    }
                  />
                </label>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* EDUCATION */}
      {tab === 'Education' && (
        <div className="adm-list-stack">
          <div className="adm-toolbar">
            <button
              type="button"
              className="adm-btn-outline"
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  education: [
                    ...(prev.education || []),
                    { course: '', school: '', period: '' },
                  ],
                }))
              }
            >
              <Plus size={14} />
              <span>Add Education</span>
            </button>
          </div>
          {education.map((edu, idx) => (
            <article key={idx} className="adm-card">
              <div className="adm-card-head">
                <span className="adm-mono adm-muted">EDU-0{idx + 1}</span>
                <button
                  type="button"
                  className="adm-btn-ghost"
                  style={{ color: 'var(--adm-rose)' }}
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      education: prev.education.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
              <div className="adm-form">
                <label>
                  <span>Course / Degree</span>
                  <input
                    value={edu.course || ''}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        education: prev.education.map((v, i) =>
                          i === idx ? { ...v, course: e.target.value } : v
                        ),
                      }))
                    }
                  />
                </label>
                <div className="adm-form-2">
                  <label>
                    <span>School / University</span>
                    <input
                      value={edu.school || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          education: prev.education.map((v, i) =>
                            i === idx ? { ...v, school: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Period</span>
                    <input
                      value={edu.period || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          education: prev.education.map((v, i) =>
                            i === idx ? { ...v, period: e.target.value } : v
                          ),
                        }))
                      }
                    />
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CERTIFICATES */}
      {tab === 'Certificates' && (
        <article className="adm-card">
          <div className="adm-card-head">
            <h2>Certificates &amp; Recognition ({certificates.length})</h2>
          </div>
          <div className="adm-inline-form" style={{ marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Add certificate or recognition…"
              value={newCert}
              onChange={(e) => setNewCert(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn-primary"
              onClick={() => {
                if (!newCert.trim()) return;
                setData((prev) => ({
                  ...prev,
                  certificates: [...(prev.certificates || []), newCert.trim()],
                }));
                setNewCert('');
              }}
            >
              <Plus size={14} />
              <span>Add Certificate</span>
            </button>
          </div>
          <div className="adm-list-stack">
            {certificates.map((cert, idx) => (
              <div key={idx} className="adm-list-row">
                <input
                  value={cert}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      certificates: prev.certificates.map((v, i) =>
                        i === idx ? e.target.value : v
                      ),
                    }))
                  }
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 0,
                    color: 'var(--adm-text)',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  className="adm-icon-btn"
                  title="Remove certificate"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      certificates: prev.certificates.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
