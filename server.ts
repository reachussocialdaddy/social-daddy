import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { fetchSiteContent } from "./lib/supabase.ts";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server-side cache
let cachedContent: any = null;
let lastFetchTime = 0;
const CACHE_DURATION = 10000; // 10 second cache for faster updates

async function getSiteContent() {
  const now = Date.now();
  if (!cachedContent || (now - lastFetchTime) > CACHE_DURATION) {
    console.time("Supabase Fetch");
    try {
      cachedContent = await fetchSiteContent();
      lastFetchTime = now;
      console.timeEnd("Supabase Fetch");
    } catch (e) {
      console.error("Cache refresh failed:", e);
      console.timeEnd("Supabase Fetch");
      return cachedContent || {}; 
    }
  }
  return cachedContent;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoint for booking meetings
  app.post("/api/book-meeting", async (req, res) => {
    const { name, phone, email, requirement } = req.body;

    if (!name || !phone || !email || !requirement) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      // Configure nodemailer
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_PORT === '465',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // Email to Owner
      const ownerMailOptions = {
        from: `"Social Daddy Lead" <${process.env.EMAIL_USER}>`,
        to: "reachus@socialdaddy.io, pratishrupawate369@gmail.com",
        subject: `New Lead from ${name}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #00C2CB;">New Lead Details</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Requirement:</strong> ${requirement}</p>
          </div>
        `,
      };

      // Email to User
      const userMailOptions = {
        from: `"Social Daddy" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Thank You for Contacting Social Daddy",
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #00C2CB;">Hello ${name},</h2>
            <p>Thank you for reaching out to Social Daddy. We have received your inquiry regarding <strong>${requirement}</strong>.</p>
            <p>Our team will connect with you shortly to discuss your project in detail.</p>
            <p>Best Regards,<br>Team Social Daddy</p>
          </div>
        `,
      };

      // Send emails
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await Promise.all([
          transporter.sendMail(ownerMailOptions),
          transporter.sendMail(userMailOptions)
        ]);
      } else {
        console.warn("Email credentials not configured. Skipping email sending.");
      }

      res.status(200).json({ message: "Meeting booked successfully" });
    } catch (error) {
      console.error("Error booking meeting:", error);
      res.status(500).json({ error: "Failed to book meeting" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve static files from dist
    app.use(express.static(path.join(__dirname, "dist"), { index: false }));
    
    // SPA fallback with data hydration
    app.get("*", async (req, res) => {
      try {
        const template = fs.readFileSync(path.join(__dirname, "dist", "index.html"), "utf-8");
        const content = await getSiteContent();
        
        // Inject initial data into the HTML
        const html = template.replace(
          '</head>',
          `<script>window.__INITIAL_DATA__ = ${JSON.stringify(content)};</script></head>`
        );
        
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        console.error("Hydration error:", e);
        res.sendFile(path.join(__dirname, "dist", "index.html"));
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
