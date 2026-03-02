const mongoose = require('mongoose');

const OUTCOMES = ['SUCCESS','EXPIRED','REVOKED','VIEW_LIMIT','WRONG_PASSWORD','IP_MISMATCH','NOT_FOUND'];

const auditLogSchema = new mongoose.Schema({
  tokenId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Token', required: true },
  timestamp:   { type: Date,   default: Date.now },
  ipHash:      { type: String, required: true },
  userAgentHash:{ type: String,required: true },
  outcome:     { type: String, enum: OUTCOMES, required: true },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
