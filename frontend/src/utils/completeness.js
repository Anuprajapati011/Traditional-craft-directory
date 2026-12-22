const COMPLETENESS_FIELDS = [
  { key: 'name', label: 'Artisan name' },
  { key: 'craftId', label: 'Craft category' },
  { key: 'specialization', label: 'Specialization' },
  { key: 'yearsExperience', label: 'Years of experience' },
  { key: 'region', label: 'State / region' },
  { key: 'culturalOrigin', label: 'Cultural origin' },
  { key: 'workshopAddress', label: 'Workshop address' },
  { key: 'contactPhone', label: 'Contact number', altKey: 'contactEmail' },
  { key: 'bio', label: 'Artisan background' },
  { key: 'techniques', label: 'Technique description' },
];

export function calculateProfileCompleteness(artisan) {
  if (!artisan) return { percentage: 0, missing: COMPLETENESS_FIELDS.map((f) => f.label) };
  const missing = [];
  let filled = 0;

  for (const field of COMPLETENESS_FIELDS) {
    const val = artisan[field.key];
    const altVal = field.altKey ? artisan[field.altKey] : null;
    const isPresent =
      (typeof val === 'number' && val >= 0) ||
      (typeof val === 'string' && val.trim().length > 0) ||
      (typeof altVal === 'string' && altVal.trim().length > 0);
    if (isPresent) {
      filled += 1;
    } else {
      missing.push(field.label);
    }
  }

  return {
    percentage: Math.round((filled / COMPLETENESS_FIELDS.length) * 100),
    filled,
    total: COMPLETENESS_FIELDS.length,
    missing,
  };
}

export function formatDate(dateStr) {
  if (!dateStr) return 'Not recorded';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}
