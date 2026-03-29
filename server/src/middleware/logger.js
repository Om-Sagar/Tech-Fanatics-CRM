/**
 * Request Logger Middleware
 */

const logger = (req, res, next) => {
  const now = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const ip = req.ip || req.connection.remoteAddress;

  // Log request
  console.log(`[${now}] ${method} ${url} - ${ip}`);

  // Log response after it's sent
  res.on('finish', () => {
    console.log(`[${now}] ${method} ${url} - Status: ${res.statusCode} - ${ip}`);
  });

  next();
};

export default logger;
