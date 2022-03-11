/**
 * This file provides a middleware that vertify the request must come from the Healthy Age Mart site (hosted by Shopify)
 * in the production environment. If the environment is in development, then it can accept any request.
 */
"use stricts"
const crypto = require("crypto");


module.exports = (req, res, next) => {
  console.log(process.env.NODE_ENV);
  if (process.env.ISDEV == "true") {
    req.body = JSON.parse(req.body.toString());
    next();
  } else {
    const hash = crypto
    .createHmac('sha256', process.env.SHOPIFY_SECRET_WEBHOOK_KEY)
    .update(req.body, 'utf8', 'hex')
    .digest('base64');

    const hmac = req.get('X-Shopify-Hmac-Sha256');

    if (hash === hmac) {
      req.body = JSON.parse(req.body.toString());
      next();
    } else {
      return res.status(403).json({ 
        success: false, 
        message: "Incoming request must coming from the Healthy Age Mart site (hosted by Shopify)" 
      })
    }
  }
}