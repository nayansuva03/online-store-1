export const ok = (res, message, extra = {}) =>
  res.status(200).json({ success: true, message, ...extra });

export const fail = (res, status, message, extra = {}) =>
  res.status(status).json({ success: false, message, ...extra });
