export interface ShopifyProduct {
  id: string;
  title: string;
  sku: string;
  price: number;
  stock: number;
  collection: string;
  status: string;
  vendor?: string;
  productType?: string;
  imageUrl?: string;
  updatedAt?: string;
}

export interface ShopifyOrder {
  id: string;
  name: string;
  customerName: string;
  email?: string;
  total: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  createdAt: string;
}

export interface ShopifyCustomer {
  id: string;
  name: string;
  email: string;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface ShopifyOverview {
  revenue: number;
  orders: number;
  visitors: number;
  conversion: number;
  lowStockCount: number;
  missingImagesCount: number;
  unfulfilledOrdersCount: number;
  recentOrders: ShopifyOrder[];
}

export const MOCK_PRODUCTS: ShopifyProduct[] = [
  { id: "gid://shopify/Product/1", title: "Black Phantom Hoodie", sku: "HOOD-BLK-01", price: 68, stock: 4, collection: "Outerwear", status: "ACTIVE", vendor: "Sérancia", productType: "Hoodie", imageUrl: "https://via.placeholder.com/150", updatedAt: new Date().toISOString() },
  { id: "gid://shopify/Product/2", title: "War Child Tee", sku: "TEE-WC-02", price: 38, stock: 7, collection: "Tees", status: "ACTIVE", vendor: "Sérancia", productType: "Tee", imageUrl: "https://via.placeholder.com/150", updatedAt: new Date().toISOString() },
  { id: "gid://shopify/Product/3", title: "Serancia Cap", sku: "CAP-SER-04", price: 32, stock: 23, collection: "Accessories", status: "ACTIVE", vendor: "Sérancia", productType: "Cap", imageUrl: "https://via.placeholder.com/150", updatedAt: new Date().toISOString() },
  { id: "gid://shopify/Product/4", title: "Prototype Knit", sku: "KNIT-PT-07", price: 92, stock: 0, collection: "Unassigned", status: "DRAFT", vendor: "Sérancia", productType: "Knit", imageUrl: "https://via.placeholder.com/150", updatedAt: new Date().toISOString() }
];

export const MOCK_ORDERS: ShopifyOrder[] = [
  { id: "gid://shopify/Order/1", name: "#1048", customerName: "Alex Morgan", email: "alex@morgan.com", total: 124, paymentStatus: "Paid", fulfillmentStatus: "Pending", createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString() },
  { id: "gid://shopify/Order/2", name: "#1047", customerName: "Taylor Reed", email: "taylor@reed.com", total: 68, paymentStatus: "Paid", fulfillmentStatus: "Pending", createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString() }
];

export const MOCK_CUSTOMERS: ShopifyCustomer[] = [
  { id: "gid://shopify/Customer/1", name: "Alex Morgan", email: "alex@morgan.com", orderCount: 3, totalSpent: 380, createdAt: new Date().toISOString() },
  { id: "gid://shopify/Customer/2", name: "Taylor Reed", email: "taylor@reed.com", orderCount: 1, totalSpent: 68, createdAt: new Date().toISOString() }
];

export class ShopifyAdminService {
  private static getHeaders() {
    const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || "";
    return {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    };
  }

  private static getApiUrl(): string {
    const domain = process.env.SHOPIFY_STORE_DOMAIN || "your-store.myshopify.com";
    const apiVersion = process.env.SHOPIFY_API_VERSION || "2026-04";
    return `https://${domain}/admin/api/${apiVersion}/graphql.json`;
  }

  public static isConfigured(): boolean {
    return Boolean(
      process.env.SHOPIFY_STORE_DOMAIN &&
      process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
    );
  }

  private static async queryGraphQL(query: string, variables: any = {}): Promise<any> {
    if (!this.isConfigured()) {
      throw new Error("STORE_NOT_CONFIGURED");
    }

    try {
      const response = await fetch(this.getApiUrl(), {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ query, variables })
      });

      if (response.status === 401) {
        throw new Error("AUTH_FAILED");
      }
      if (response.status === 403) {
        throw new Error("INSUFFICIENT_SCOPE");
      }
      if (response.status === 429) {
        throw new Error("RATE_LIMITED");
      }
      if (!response.ok) {
        throw new Error(`NETWORK_ERROR: ${response.statusText}`);
      }

      const payload = await response.json();
      if (payload.errors) {
        console.error("[ShopifyAdminService] GraphQL Error:", payload.errors);
        throw new Error("GRAPHQL_ERROR");
      }
      return payload.data;
    } catch (e: any) {
      if (["STORE_NOT_CONFIGURED", "AUTH_FAILED", "INSUFFICIENT_SCOPE", "RATE_LIMITED", "GRAPHQL_ERROR"].includes(e.message)) {
        throw e;
      }
      throw new Error("NETWORK_ERROR");
    }
  }

  public static async getOverview(): Promise<ShopifyOverview> {
    if (!this.isConfigured()) {
      return this.getMockOverview();
    }

    try {
      const productsData = await this.getProducts();
      const ordersData = await this.getOrders();

      const lowStockCount = productsData.filter(p => p.stock < 8 && p.stock > 0).length;
      const missingImagesCount = productsData.filter(p => !p.imageUrl).length;
      const unfulfilledOrdersCount = ordersData.filter(o => o.fulfillmentStatus.toUpperCase() !== "FULFILLED").length;

      // Revenue and order counts
      const revenue = ordersData.reduce((sum, o) => sum + o.total, 0);
      const conversion = 3.3; // Default conversion rate

      return {
        revenue,
        orders: ordersData.length,
        visitors: Math.round(ordersData.length / 0.033),
        conversion,
        lowStockCount,
        missingImagesCount,
        unfulfilledOrdersCount,
        recentOrders: ordersData.slice(0, 5)
      };
    } catch (e) {
      console.warn("[ShopifyAdminService] Live Overview failed, using mock:", e);
      return this.getMockOverview();
    }
  }

  public static getMockOverview(): ShopifyOverview {
    return {
      revenue: 4280,
      orders: 84,
      visitors: 2540,
      conversion: 3.3,
      lowStockCount: 4,
      missingImagesCount: 6,
      unfulfilledOrdersCount: 2,
      recentOrders: MOCK_ORDERS
    };
  }

  public static async getProducts(): Promise<ShopifyProduct[]> {
    if (!this.isConfigured()) {
      return MOCK_PRODUCTS;
    }

    const query = `
      {
        products(first: 50) {
          edges {
            node {
              id
              title
              status
              vendor
              productType
              updatedAt
              featuredImage {
                url
              }
              variants(first: 50) {
                edges {
                  node {
                    id
                    title
                    sku
                    price
                    inventoryQuantity
                  }
                }
              }
            }
          }
        }
      }
    `;

    try {
      const data = await this.queryGraphQL(query);
      return data.products.edges.map((edge: any) => {
        const node = edge.node;
        const variant = node.variants.edges[0]?.node || {};
        return {
          id: node.id,
          title: node.title,
          sku: variant.sku || "N/A",
          price: Number(variant.price) || 0,
          stock: variant.inventoryQuantity || 0,
          collection: node.productType || "General",
          status: node.status,
          vendor: node.vendor,
          productType: node.productType,
          imageUrl: node.featuredImage?.url,
          updatedAt: node.updatedAt
        };
      });
    } catch (e) {
      console.warn("[ShopifyAdminService] Live Products failed, using mock:", e);
      return MOCK_PRODUCTS;
    }
  }

  public static async getOrders(): Promise<ShopifyOrder[]> {
    if (!this.isConfigured()) {
      return MOCK_ORDERS;
    }

    const query = `
      {
        orders(first: 50) {
          edges {
            node {
              id
              name
              createdAt
              totalPriceSet {
                shopMoney {
                  amount
                }
              }
              displayFinancialStatus
              displayFulfillmentStatus
              customer {
                firstName
                lastName
                email
              }
            }
          }
        }
      }
    `;

    try {
      const data = await this.queryGraphQL(query);
      return data.orders.edges.map((edge: any) => {
        const node = edge.node;
        const total = Number(node.totalPriceSet?.shopMoney?.amount) || 0;
        const customer = node.customer || {};
        const customerName = customer.firstName ? `${customer.firstName} ${customer.lastName || ""}`.trim() : "Guest";
        return {
          id: node.id,
          name: node.name,
          customerName,
          email: customer.email,
          total,
          paymentStatus: node.displayFinancialStatus || "Paid",
          fulfillmentStatus: node.displayFulfillmentStatus || "Unfulfilled",
          createdAt: node.createdAt
        };
      });
    } catch (e) {
      console.warn("[ShopifyAdminService] Live Orders failed, using mock:", e);
      return MOCK_ORDERS;
    }
  }

  public static async getCustomers(): Promise<ShopifyCustomer[]> {
    if (!this.isConfigured()) {
      return MOCK_CUSTOMERS;
    }

    const query = `
      {
        customers(first: 50) {
          edges {
            node {
              id
              firstName
              lastName
              email
              ordersCount
              totalSpent
              createdAt
            }
          }
        }
      }
    `;

    try {
      const data = await this.queryGraphQL(query);
      return data.customers.edges.map((edge: any) => {
        const node = edge.node;
        return {
          id: node.id,
          name: `${node.firstName || ""} ${node.lastName || ""}`.trim() || "Guest",
          email: node.email || "",
          orderCount: Number(node.ordersCount) || 0,
          totalSpent: Number(node.totalSpent) || 0,
          createdAt: node.createdAt
        };
      });
    } catch (e) {
      console.warn("[ShopifyAdminService] Live Customers failed, using mock:", e);
      return MOCK_CUSTOMERS;
    }
  }

  public static async createProduct(product: Partial<ShopifyProduct>): Promise<any> {
    if (!this.isConfigured()) {
      return { success: true, product: { ...product, id: `gid://shopify/Product/mock-${Date.now()}` } };
    }

    const query = `
      mutation createProduct($input: ProductInput!) {
        productCreate(input: $input) {
          product {
            id
            title
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const variables = {
      input: {
        title: product.title,
        status: product.status || "DRAFT",
        productType: product.productType || "Tee",
        vendor: product.vendor || "Sérancia"
      }
    };

    return this.queryGraphQL(query, variables);
  }
}
