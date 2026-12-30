import { useEffect, useState } from 'react';
import { Ruler, Plus, Trash2, Edit3 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  getMeasurements,
  createMeasurement,
  updateMeasurement,
  deleteMeasurement,
} from '../services/seworaApi';
import '../styles/Dashboard.css';

const CATEGORY_FIELDS = {
  Blouse: ['shoulder', 'bust', 'waist', 'sleeveLength', 'blouseLength'],
  Chudithar: ['shoulder', 'bust', 'waist', 'hip', 'sleeveLength', 'topLength', 'pantLength'],
  Salwar: ['shoulder', 'bust', 'waist', 'hip', 'sleeveLength', 'topLength', 'pantLength'],
  'Custom Dress': ['shoulder', 'bust', 'waist', 'hip', 'sleeveLength', 'topLength'],
  Pants: ['waist', 'hip', 'pantLength'],
};

const FIELD_LABELS = {
  shoulder: 'Shoulder (in)',
  bust: 'Bust (in)',
  waist: 'Waist (in)',
  hip: 'Hip (in)',
  sleeveLength: 'Sleeve Length (in)',
  blouseLength: 'Blouse Length (in)',
  topLength: 'Top Length (in)',
  pantLength: 'Pant Length (in)',
};

const MeasurementPassport = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [label, setLabel] = useState('');
  const [garmentCategory, setGarmentCategory] = useState('Blouse');
  const [measurements, setMeasurements] = useState({});
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const res = await getMeasurements();
      setProfiles(res.data || []);
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.response?.status === 401
            ? 'Please login as a customer to view and save your Measurement Passport.'
            : err.response?.data?.message || 'Unable to load measurements.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setGarmentCategory('Blouse');
    setMeasurements({});
    setNotes('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    const errors = {};
    if (!label.trim() || label.trim().length < 2) {
      errors.label = 'Profile name must be at least 2 characters';
    }
    const active = CATEGORY_FIELDS[garmentCategory] || CATEGORY_FIELDS.Blouse;
    let filledCount = 0;
    active.forEach((field) => {
      const val = measurements[field];
      if (val !== undefined && val !== '') {
        filledCount += 1;
        if (Number(val) <= 0 || Number.isNaN(Number(val))) {
          errors[field] = `${FIELD_LABELS[field]} must be a positive number`;
        }
      }
    });
    if (filledCount === 0) {
      errors.general = 'Please enter at least one positive measurement value';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus({
        type: 'error',
        message: errors.general || 'Please correct the invalid measurement fields.',
      });
      return;
    }

    try {
      if (editingId) {
        await updateMeasurement(editingId, { label, garmentCategory, measurements, notes });
        setStatus({ type: 'success', message: 'Measurement profile updated!' });
      } else {
        await createMeasurement({ label, garmentCategory, measurements, notes });
        setStatus({ type: 'success', message: 'Measurement profile saved!' });
      }
      resetForm();
      loadProfiles();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save measurement profile.',
      });
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setLabel(p.label);
    setGarmentCategory(p.garmentCategory);
    setMeasurements(p.measurements || {});
    setNotes(p.notes || '');
  };

  const handleDelete = async (id) => {
    try {
      await deleteMeasurement(id);
      loadProfiles();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete measurement.',
      });
    }
  };

  const activeFields = CATEGORY_FIELDS[garmentCategory] || CATEGORY_FIELDS.Blouse;

  return (
    <div className="sewora-page">
      <Navbar />
      <main className="sewora-main">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow-pill">
                <Ruler size={14} /> Personal Fit Archive
              </span>
              <h1>Measurement Passport</h1>
              <p>
                Save accurate measurements for blouses, chudithars, and custom outfits for
                effortless repeat bookings.
              </p>
            </div>
          </div>

          {status.message && (
            <div className={`alert-box ${status.type}`}>{status.message}</div>
          )}

          <form onSubmit={handleSave} className="panel-card" noValidate>
            <div className="panel-header">
              <h2>{editingId ? 'Edit Measurement Profile' : 'Add New Measurement Profile'}</h2>
              {editingId && (
                <button type="button" className="btn btn-outline btn-sm" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="m-label">Profile Name *</label>
                <input
                  id="m-label"
                  className="sewora-input"
                  placeholder="e.g. Festive Silk Blouse"
                  value={label}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, label: '' }));
                    setLabel(e.target.value);
                  }}
                />
                {fieldErrors.label && <span className="field-error">{fieldErrors.label}</span>}
              </div>
              <div className="field-group">
                <label htmlFor="m-category">Garment Category *</label>
                <select
                  id="m-category"
                  className="sewora-select"
                  value={garmentCategory}
                  onChange={(e) => setGarmentCategory(e.target.value)}
                >
                  {Object.keys(CATEGORY_FIELDS).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {activeFields.map((field) => (
                <div key={field} className="field-group">
                  <label htmlFor={`m-${field}`}>{FIELD_LABELS[field]}</label>
                  <input
                    id={`m-${field}`}
                    type="number"
                    step="0.1"
                    className="sewora-input"
                    placeholder="Inches"
                    value={measurements[field] ?? ''}
                    onChange={(e) => {
                      setFieldErrors((p) => ({ ...p, [field]: '' }));
                      setMeasurements((prev) => ({
                        ...prev,
                        [field]: e.target.value,
                      }));
                    }}
                  />
                  {fieldErrors[field] && (
                    <span className="field-error">{fieldErrors[field]}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="field-group" style={{ marginTop: '14px' }}>
              <label htmlFor="m-notes">Fit Notes</label>
              <input
                id="m-notes"
                className="sewora-input"
                placeholder="e.g. Prefer slightly loose armhole"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ marginTop: '18px' }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} /> {editingId ? 'Update Measurement' : 'Save Measurement'}
              </button>
            </div>
          </form>

          <div className="panel-card">
            <div className="panel-header">
              <h2>Saved Measurement Profiles</h2>
            </div>
            {loading ? (
              <div className="empty-state">Loading your Measurement Passport...</div>
            ) : profiles.length === 0 ? (
              <div className="empty-state">No saved measurements yet. Add your first profile above.</div>
            ) : (
              <div className="tailors-grid">
                {profiles.map((p) => (
                  <div key={p._id} className="panel-card" style={{ marginBottom: 0 }}>
                    <div className="panel-header" style={{ marginBottom: '10px' }}>
                      <div>
                        <span className="chip">{p.garmentCategory}</span>
                        <h3 style={{ marginTop: '8px' }}>{p.label}</h3>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleEdit(p)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleDelete(p._id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="chip-row">
                      {Object.entries(p.measurements || {}).map(([k, v]) => (
                        <span key={k} className="chip" style={{ background: 'var(--cream)' }}>
                          {k}: {v}&quot;
                        </span>
                      ))}
                    </div>
                    {p.notes && (
                      <p style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {p.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MeasurementPassport;
