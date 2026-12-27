import serverless from 'serverless-http';
import app from './app.js';

const serverlessApp = serverless(app, {
  request(req, event) {
    const incomingUrl = req.url || event?.path || '/';
    if (incomingUrl.startsWith('/.netlify/functions/api')) {
      req.url = incomingUrl.replace(/^\/\.netlify\/functions\/api/, '/api') || '/api';
    }
  },
});

export async function handler(event, context) {
  // Keep Lambda/Netlify container warm across pooled TiDB connections
  if (context && typeof context === 'object') {
    context.callbackWaitsForEmptyEventLoop = false;
  }
  return serverlessApp(event, context);
}
