import { execFile, execSync } from "child_process";
import path from "path";
import fs from "fs";

export interface CLIStatus {
  cliInstalled: boolean;
  cliVersion: string;
  appLinked: boolean;
  store: string | null;
  mode: string;
  adminApiConnected: boolean;
  errors: string[];
}

export class ShopifyCLIService {
  private static workspacePath = path.resolve(process.cwd(), "integrations", "shopify");

  public static async getStatus(): Promise<CLIStatus> {
    const errors: string[] = [];
    let cliInstalled = false;
    let cliVersion = "";
    let appLinked = false;
    let store: string | null = null;

    // Detect Shopify CLI version with strict timeout to prevent hanging
    try {
      cliVersion = execSync("shopify --version", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 2500 }).trim();
      cliInstalled = true;
    } catch (e: any) {
      // Fallback detection with strict timeout
      try {
        cliVersion = execSync("npx shopify --version", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 2500 }).trim();
        cliInstalled = true;
      } catch (err: any) {
        errors.push("Shopify CLI is not installed or not in PATH.");
      }
    }

    // Check if app is linked by looking at shopify.app.toml
    const tomlPath = path.join(this.workspacePath, "shopify.app.toml");
    if (fs.existsSync(tomlPath)) {
      try {
        const content = fs.readFileSync(tomlPath, "utf8");
        appLinked = content.includes("client_id");
        
        // Simple regex parse for store/domain if present in config
        const storeMatch = content.match(/store\s*=\s*"([^"]+)"/);
        if (storeMatch) {
          store = storeMatch[1];
        }
      } catch (err: any) {
        errors.push("Failed to parse shopify.app.toml config.");
      }
    }

    // Try executing shopify app info with timeout
    if (cliInstalled && fs.existsSync(tomlPath)) {
      try {
        const info = execSync("shopify app info --json", {
          cwd: this.workspacePath,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
          timeout: 3000
        });
        const parsed = JSON.parse(info);
        if (parsed.app) {
          appLinked = true;
          if (parsed.storeFqdn) {
            store = parsed.storeFqdn;
          }
        }
      } catch (e) {
        // Safe fallback if JSON/Command fails or times out
      }
    }

    return {
      cliInstalled,
      cliVersion,
      appLinked,
      store,
      mode: "simulation",
      adminApiConnected: false,
      errors
    };
  }

  public static async runInit(): Promise<string> {
    return new Promise((resolve, reject) => {
      // Run init setup safely without destructive options
      const child = execFile("shopify", ["app", "init", "--help"], { cwd: this.workspacePath, timeout: 5000 }, (err, stdout, stderr) => {
        if (err) {
          reject(err);
        } else {
          resolve(stdout || stderr);
        }
      });
    });
  }
}
