const crypto = require('crypto');

exports.generateDownloadToken = (orderId, productId) => {
  const payload = `${orderId}:${productId}:${Date.now()}`;
  const token = crypto
    .createHmac('sha256', process.env.DOWNLOAD_SECRET)
    .update(payload)
    .digest('hex');
  
  return {
    token,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  };
};

exports.validateDownloadToken = (token, orderId, productId, storedToken, expiresAt) => {
  if (Date.now() > expiresAt) return false;
  return token === storedToken;
};