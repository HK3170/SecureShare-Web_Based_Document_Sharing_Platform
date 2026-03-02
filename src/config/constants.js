module.exports = {
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'image/png',
    'image/jpeg',
    'image/jpg',
  ],
  MAX_FILE_SIZE: (parseInt(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024,
  EXPIRY_OPTIONS: [
    { label: '1 Hour',      ms: 3600000 },
    { label: '24 Hours',    ms: 86400000 },
    { label: '7 Days',      ms: 604800000 },
    { label: '1 Min (Demo)',ms: 60000 },
    { label: '2 Min (Demo)',ms: 120000 },
  ],
  VIEW_OPTIONS: [0, 1, 3, 5, 10],
};
