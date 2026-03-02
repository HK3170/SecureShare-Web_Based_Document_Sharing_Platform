const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  token:        { type: String, required: true, unique: true, index: true },
  fileId:       { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true },
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt:    { type: Date,    required: true, index: true },
  maxViews:     { type: Number,  default: 0 },   // 0 = unlimited
  viewsUsed:    { type: Number,  default: 0 },
  passwordHash: { type: String,  default: null },
  revoked:      { type: Boolean, default: false },
  ipBind:       { type: String,  default: null },
  userAgentBind:{ type: String,  default: null },
}, { timestamps: true });

module.exports = mongoose.model('Token', tokenSchema);
