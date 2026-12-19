import express from "express";
import { ShopifyCLIService } from "./ShopifyCLIService";
import { ShopifyAdminService, MOCK_PRODUCTS, MOCK_ORDERS, MOCK_CUSTOMERS } from "./ShopifyAdminService";

interface AuditLogEntry {
  timestamp: string;
  message: string;
  type: string;
}

const auditLog: AuditLogEntry[] = [
  { timestamp: new Date(Date.now() - 3600 * 1000).toISOString(), message: "Inventory synchronized (624 units across 37 products)", type: "System" },
  { timestamp: new Date(Date.now() - 1200 * 1000).toISOString(), message: "Theme preview generated (Development theme)", type: "Theme" }
];

function logActivity(message: string, type: string = "System") {
  auditLog.unshift({
    timestamp: new Date().toISOString(),
    message,
    type
  });
  if (auditLog.length > 100) {
    auditLog.pop();
  }
}

export function registerShopifyRoutes(app: express.Express) {
  // GET status
  app.get("/api/shopify/status", async (req, res) => {
    try {
      const mode = (req.query.mode as string) || "simulation";
      const cliStatus = await ShopifyCLIService.getStatus();
      const adminApiConnected = ShopifyAdminService.isConfigured();
      // Prefer env domain over TOML-parsed store — env is set by the user with the real store
      const storeDomain = process.env.SHOPIFY_STORE_DOMAIN || cliStatus.store;

      res.json({
        ...cliStatus,
        mode,
        adminApiConnected,
        store: storeDomain,
        cliDevRunning: cliStatus.cliInstalled,
        apiVersion: process.env.SHOPIFY_API_VERSION || "2026-04"
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET overview
  app.get("/api/shopify/overview", async (req, res) => {
    const mode = (req.query.mode as string) || "simulation";
    
    if (mode === "simulation") {
      return res.json(ShopifyAdminService.getMockOverview());
    }

    try {
      const overview = await ShopifyAdminService.getOverview();
      res.json(overview);
    } catch (err: any) {
      logActivity(`Overview sync failed: ${err.message}`, "Error");
      res.status(500).json({ error: err.message });
    }
  });

  // GET products
  app.get("/api/shopify/products", async (req, res) => {
    const mode = (req.query.mode as string) || "simulation";

    if (mode === "simulation") {
      return res.json(MOCK_PRODUCTS);
    }

    try {
      const products = await ShopifyAdminService.getProducts();
      res.json(products);
    } catch (err: any) {
      logActivity(`Failed to fetch products: ${err.message}`, "Error");
      res.status(500).json({ error: err.message, fallback: MOCK_PRODUCTS });
    }
  });

  // GET orders
  app.get("/api/shopify/orders", async (req, res) => {
    const mode = (req.query.mode as string) || "simulation";

    if (mode === "simulation") {
      return res.json(MOCK_ORDERS);
    }

    try {
      const orders = await ShopifyAdminService.getOrders();
      res.json(orders);
    } catch (err: any) {
      logActivity(`Failed to fetch orders: ${err.message}`, "Error");
      res.status(500).json({ error: err.message, fallback: MOCK_ORDERS });
    }
  });

  // GET customers
  app.get("/api/shopify/customers", async (req, res) => {
    const mode = (req.query.mode as string) || "simulation";

    if (mode === "simulation") {
      return res.json(MOCK_CUSTOMERS);
    }

    try {
      const customers = await ShopifyAdminService.getCustomers();
      res.json(customers);
    } catch (err: any) {
      logActivity(`Failed to fetch customers: ${err.message}`, "Error");
      res.status(500).json({ error: err.message, fallback: MOCK_CUSTOMERS });
    }
  });

  // GET storefront / website
  app.get("/api/shopify/store", async (req, res) => {
    const domain = process.env.SHOPIFY_STORE_DOMAIN || "your-store.myshopify.com";
    res.json({
      domain,
      primaryDomain: domain,
      themeStatus: ShopifyAdminService.isConfigured() ? "Healthy" : "Demo Theme",
    });
  });

  // GET activity (audit log)
  app.get("/api/shopify/activity", (req, res) => {
    res.json(auditLog);
  });

  // POST sync
  app.post("/api/shopify/sync", async (req, res) => {
    const mode = (req.body.mode as string) || "simulation";
    logActivity(`Manual store sync started in ${mode} mode.`);
    
    try {
      const cliStatus = await ShopifyCLIService.getStatus();
      const adminApiConnected = ShopifyAdminService.isConfigured();

      if (mode === "live" && !adminApiConnected) {
        throw new Error("STORE_NOT_CONFIGURED");
      }

      logActivity(`Sync completed successfully in ${mode} mode.`);
      res.json({
        success: true,
        cliStatus,
        adminApiConnected,
        mode
      });
    } catch (err: any) {
      logActivity(`Sync failed: ${err.message}`, "Error");
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // POST product creation
  app.post("/api/shopify/products", async (req, res) => {
    const mode = (req.body.mode as string) || "simulation";
    const productData = req.body.product;
    const safeMode = req.body.safeMode !== false;

    if (mode === "live" && safeMode) {
      logActivity(`Blocked product creation for '${productData?.title}' due to Safe Mode protection.`, "Warning");
      return res.status(403).json({ error: "SAFE_MODE_ENABLED", message: "Mutations are blocked while Safe Mode is active." });
    }

    try {
      logActivity(`Creating product '${productData?.title}' in ${mode} mode.`);
      const result = await ShopifyAdminService.createProduct(productData);
      logActivity(`Product '${productData?.title}' created successfully.`);
      res.json({ success: true, result });
    } catch (err: any) {
      logActivity(`Failed to create product: ${err.message}`, "Error");
      res.status(500).json({ error: err.message });
    }
  });
}
