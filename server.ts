import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  addOffer,
  addProduct,
  addReview,
  createBusiness,
  deleteOffer,
  deleteProduct,
  getBusinessById,
  getUsers,
  getVendorAnalytics,
  listBusinesses,
  listVerifications,
  logInteraction,
  registerUser,
  updateBusiness,
  updateOffer,
  updateProduct,
  updateVerification,
} from './src/server/store.ts';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'LocalRoots AI API' });
  });

  // Users / Auth
  app.get('/api/users', (_req, res) => {
    res.json(getUsers());
  });

  app.post('/api/users/register', (req, res) => {
    const { name, email, phone, role, locality } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    const user = registerUser({
      name,
      email,
      phone: phone || '+91 98000 00000',
      role: role || 'customer',
      locality: locality || 'Indiranagar',
    });
    res.status(201).json(user);
  });

  // Businesses
  app.get('/api/businesses', (req, res) => {
    const { search, category, locality, verifiedOnly, activeOffersOnly } = req.query;
    const items = listBusinesses({
      search: typeof search === 'string' ? search : undefined,
      category: typeof category === 'string' ? category : undefined,
      locality: typeof locality === 'string' ? locality : undefined,
      verifiedOnly: verifiedOnly === 'true',
      activeOffersOnly: activeOffersOnly === 'true',
    });
    res.json(items);
  });

  app.get('/api/businesses/:id', (req, res) => {
    const biz = getBusinessById(req.params.id);
    if (!biz) {
      return res.status(404).json({ error: 'Business not found.' });
    }
    res.json(biz);
  });

  app.post('/api/businesses', (req, res) => {
    const body = req.body || {};
    if (!body.name || !body.category || !body.address || !body.contact_phone) {
      return res.status(400).json({
        error: 'Business name, category, address, and contact phone are required.',
      });
    }
    const created = createBusiness(body);
    res.status(201).json(created);
  });

  app.patch('/api/businesses/:id', (req, res) => {
    const updated = updateBusiness(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Business not found.' });
    }
    res.json(updated);
  });

  // Products
  app.post('/api/businesses/:id/products', (req, res) => {
    const { name, price } = req.body || {};
    if (!name || price === undefined || Number.isNaN(Number(price))) {
      return res.status(400).json({ error: 'Product name and valid price are required.' });
    }
    const product = addProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ error: 'Business not found.' });
    res.status(201).json(product);
  });

  app.patch('/api/products/:productId', (req, res) => {
    const updated = updateProduct(req.params.productId, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.json(updated);
  });

  app.delete('/api/products/:productId', (req, res) => {
    const ok = deleteProduct(req.params.productId);
    if (!ok) return res.status(404).json({ error: 'Product not found.' });
    res.json({ deleted: true });
  });

  // Offers
  app.post('/api/businesses/:id/offers', (req, res) => {
    const { title, valid_until } = req.body || {};
    if (!title || !valid_until) {
      return res.status(400).json({ error: 'Offer title and expiry date are required.' });
    }
    const offer = addOffer(req.params.id, req.body);
    if (!offer) return res.status(404).json({ error: 'Business not found.' });
    res.status(201).json(offer);
  });

  app.patch('/api/offers/:offerId', (req, res) => {
    const updated = updateOffer(req.params.offerId, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Offer not found.' });
    res.json(updated);
  });

  app.delete('/api/offers/:offerId', (req, res) => {
    const ok = deleteOffer(req.params.offerId);
    if (!ok) return res.status(404).json({ error: 'Offer not found.' });
    res.json({ deleted: true });
  });

  // Reviews
  app.post('/api/businesses/:id/reviews', (req, res) => {
    const { author_name, comment, rating } = req.body || {};
    if (!author_name || !comment) {
      return res.status(400).json({ error: 'Author name and review comment are required.' });
    }
    const review = addReview(req.params.id, {
      author_name,
      locality: req.body.locality || 'Indiranagar',
      rating: Number(rating) || 5,
      comment,
    });
    if (!review) return res.status(404).json({ error: 'Business not found.' });
    res.status(201).json(review);
  });

  // Verification Requests (Admin)
  app.get('/api/verifications', (_req, res) => {
    res.json(listVerifications());
  });

  app.patch('/api/verifications/:id', (req, res) => {
    const updated = updateVerification(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Verification request not found.' });
    res.json(updated);
  });

  // Analytics & Interaction Logging
  app.post('/api/analytics/log', (req, res) => {
    const { business_id, event_type } = req.body || {};
    if (!business_id || !event_type) {
      return res.status(400).json({ error: 'business_id and event_type are required.' });
    }
    const log = logInteraction(req.body);
    res.status(201).json(log);
  });

  app.get('/api/analytics/vendor/:businessId', (req, res) => {
    const summary = getVendorAnalytics(req.params.businessId);
    res.json(summary);
  });

  function createGeminiClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }

  // Server-side LocalRoots Market Brief using Interactions API
  app.post('/api/ai/market-insights', async (req, res) => {
    const { businessId } = req.body || {};
    const biz = getBusinessById(businessId || 'biz_1');
    if (!biz) return res.status(404).json({ error: 'Business not found.' });
    const analytics = getVendorAnalytics(biz.id);

    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets in AI Studio.',
      });
    }

    try {
      const prompt = `You are a neighborhood retail analyst for Indian local businesses. Given this shop data:
Shop: ${biz.name} (${biz.category} in ${biz.locality}, ${biz.city})
Profile Views: ${analytics.kpis.profile_views.value} (+${analytics.kpis.profile_views.growth}%)
WhatsApp Enquiries: ${analytics.kpis.enquiries.whatsapp_count}, Calls: ${analytics.kpis.enquiries.call_count}
Top locality share: ${analytics.locality_breakdown.map((l) => `${l.locality} ${l.percentage}%`).join(', ')}
Top item: ${analytics.top_items[0]?.name || 'Storefront'}
Return exactly 3 concise, practical recommendations (1 sentence each).`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              recommendations: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['recommendations'],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      if (Array.isArray(parsed.recommendations) && parsed.recommendations.length > 0) {
        return res.json({ source: 'gemini', recommendations: parsed.recommendations.slice(0, 3) });
      }
      return res.status(502).json({ error: 'Unexpected response format from Gemini.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to generate market brief.';
      return res.status(500).json({ error: message });
    }
  });

  // Server-side LocalRoots AI Neighborhood Assistant
  app.post('/api/ai/assistant', async (req, res) => {
    const { messages, currentPage } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Please enter a question for the assistant.' });
    }

    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY is missing or invalid. Please check your key in Settings > Secrets.',
      });
    }

    const shops = listBusinesses();
    const directoryContext = shops
      .map((s) => {
        const offers = s.offers.filter((o) => o.is_active).map((o) => `${o.title} (${o.coupon_code})`).join('; ');
        const items = s.products.slice(0, 4).map((p) => `${p.name}: ₹${p.price}`).join(', ');
        return `- ${s.name} [${s.category}, ${s.locality}, ${s.is_verified ? 'Verified' : 'Pending'} ${s.submitted_documents.license_type}] | Hours: ${s.opening_hours} | Items: ${items || 'N/A'}${offers ? ` | Offers: ${offers}` : ''}`;
      })
      .join('\n');

    const systemInstruction = `You are the LocalRoots AI Citizen & Merchant Assistant for an Indian neighborhood commerce & fair-price verification portal.
Be helpful, concise (2-4 short sentences unless asked for details), and warm. Quote exact shop names, localities, INR (₹) prices, coupon codes, and verification statuses from the live directory below. Never invent shops not in the directory.
Current portal view: ${currentPage || 'Explore Directory'}
Live Neighborhood Directory:
${directoryContext}`;

    const transcript = messages
      .slice(-8)
      .map((m: { role: string; text: string }) =>
        `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${String(m.text || '').slice(0, 1200)}`
      )
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: transcript,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Assistant returned an empty response.' });
      }
      return res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Assistant request failed.';
      return res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or static serving
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LocalRoots AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
