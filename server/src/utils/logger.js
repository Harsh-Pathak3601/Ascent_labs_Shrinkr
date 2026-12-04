export const logger = {
  info(message, meta = {}) {
    if (process.env.NODE_ENV === 'test') return;
    console.log(JSON.stringify({ level: 'info', time: new Date().toISOString(), message, ...meta }));
  },
  warn(message, meta = {}) {
    if (process.env.NODE_ENV === 'test') return;
    console.warn(JSON.stringify({ level: 'warn', time: new Date().toISOString(), message, ...meta }));
  },
  error(message, meta = {}) {
    if (process.env.NODE_ENV === 'test') return;
    console.error(JSON.stringify({ level: 'error', time: new Date().toISOString(), message, ...meta }));
  },
};

