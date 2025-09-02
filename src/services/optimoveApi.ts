import { Brand, Product, Mapping, MailingItem, Language, ExportResponse, ExportRequest, EmailParametersResponse } from '@/types/optimove';

// API Service Layer - Easy to swap for real APIs
export class OptimoveApiService {

  private _baseUrl!: string;
  private _env: string;

  constructor() {
    // kick off async initialization
    this.init();
  }

  private async init() {
    const env = await this.getEnvironmentSetting();
    this._env = env;
    this._baseUrl = `${env}/sitecore/api/email-export`;
  }

  //private baseUrl = this.env + "/sitecore/api/email-export";
  // In production, replace these with real API calls
  async getBrands(): Promise<string[]> {
    if (!this._baseUrl) {
      const env = await this.getEnvironmentSetting();
      this._baseUrl = `${env}/sitecore/api/email-export`;
    }

    const fullUrl = `${this._baseUrl}/optimove-mapping/brands`;

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch brands: ${response.statusText}`);
    }

    return await response.json();
  }


  async getProducts(brandCode: string): Promise<Product[]> {
     if (!this._baseUrl) {
      const env = await this.getEnvironmentSetting();
      this._baseUrl = `${env}/sitecore/api/email-export`;
    }

    const url = `${this._baseUrl}/optimove-mapping/products?brand=${encodeURIComponent(brandCode)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Required if Sitecore uses cookie-based auth
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const productCodes: string[] = await response.json();

    const products: Product[] = productCodes.map(code => ({
      code,
      name: code,
      description: '', // Optional or use logic to set meaningful text
    }));

    return products;
  }

  async getMapping(brandCode: string, productCode: string): Promise<Mapping | null> {
    const endpoint = `/optimove-mapping?brand=${encodeURIComponent(brandCode)}&product=${encodeURIComponent(productCode)}`;

    try {
       if (!this._baseUrl) {
        const env = await this.getEnvironmentSetting();
        this._baseUrl = `${env}/sitecore/api/email-export`;
      }
    
      const response = await fetch(`${this._baseUrl}${endpoint}`);

      if (!response.ok) {
        console.error(`[API] Failed to fetch mapping. Status: ${response.status}`);
        return null;
      }

      const data = await response.json();

      const mapping: Mapping = {
        brandCode,
        productCode,
        mailingSite: data.MailingSite,
        replyTo: data.ReplyTo,
        fromAddress: data.FromAddress,
        optimoveBrandId: data.OptimoveBrandId,
        folderId: data.DefaultOptimoveFolderId,
        emailIds: [], // Or fetch/compute if needed
        defaultLanguage: data.DefaultLanguage || 'en', // Default to 'en' if not provided
      };

      return mapping;

    } catch (error) {
      console.error(`[API] Exception while fetching mapping:`, error);
      return null;
    }
  }


  async getMailingItems(mailingSite: string): Promise<MailingItem[]> {
    const endpoint = `/mailing-items?mailingSite=${encodeURIComponent(mailingSite)}`;

    try {
       if (!this._baseUrl) {
        const env = await this.getEnvironmentSetting();
        this._baseUrl = `${env}/sitecore/api/email-export`;
      }

      const response = await fetch(`${this._baseUrl}${endpoint}`);

      if (!response.ok) {
        console.error(`[API] Failed to fetch mailing items. Status: ${response.status}`);
        return [];
      }

      const data = await response.json();

      const mailingItems: MailingItem[] = data.map((item: any) => ({
        id: item.Id,
        name: item.Name,
        mailingSite: mailingSite,          // Populate from param
        templateId: undefined,             // Not provided by API
        path: '',                          // Not provided by API
        lastModified: item.LastModified,
        isActive: true,                     // Assuming true by default
        subject: item.Subject,
        version: item.Version,
        mailType: item.MailType,
        html: item.Html,
        replyToAddress: item.ReplyToAddress,
        fromAddress: item.FromAddress
      }));

      return mailingItems;
    } catch (error) {
      console.error(`[API] Exception while fetching mailing items:`, error);
      return [];
    }
  }

  async getLanguages(itemId: string): Promise<Language[]> {
    const endpoint = `/mailing-item/languages?itemId=${encodeURIComponent(itemId)}`;

    try {
      if (!this._baseUrl) {
        const env = await this.getEnvironmentSetting();
        this._baseUrl = `${env}/sitecore/api/email-export`;
      }

      const response = await fetch(`${this._baseUrl}${endpoint}`);

      if (!response.ok) {
        console.error(`[API] Failed to fetch languages. Status: ${response.status}`);
        return [];
      }

      const data = await response.json();

      const languages: Language[] = data.map((lang: any, index: number) => ({
        code: lang.Code,
        name: lang.Name,
        displayName: lang.DisplayName,
        isDefault: index === 0 // You can use some logic to define default, here it's the first one
      }));

      return languages;
    } catch (error) {
      console.error(`[API] Exception while fetching languages:`, error);
      return [];
    }
  }

  async templateExists(itemId: string, languageCode: string): Promise<boolean> {
    return true;//mockTemplateIdExists(itemId, languageCode);
  }

  

  async exportToOptimove(payload: ExportRequest): Promise<ExportResponse> {

    console.log('[ApiClient] Sending ExportToOptimove request:', payload);

    const response = await fetch('/sitecore/api/email-export/export', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add Authorization header if required
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ApiClient] ExportToOptimove failed:', errorText);
      throw new Error(`Export failed: ${response.statusText}`);
    }

    const result: ExportResponse = await response.json();
    console.log('[ApiClient] ExportToOptimove succeeded:', result);
    return result;
  }

  // Utility method to construct preview URL
  constructPreviewUrl(itemId: string, languageCode: string, mailingSite: string): string {
    //  if (!this._env) {
    //     const env = await this.getEnvironmentSetting();
    //     this._env = env;
    //   }

    return `${this._env}/?sc_itemid=${itemId}&sc_lang=${languageCode}&sc_mode=normal&mailExportMode=true&sc_site=${mailingSite}`;
  }

  async getEmailParameters(brandId: number): Promise<EmailParametersResponse> {
    if (!this._baseUrl) {
      const env = await this.getEnvironmentSetting();
      this._baseUrl = `${env}/sitecore/api/email-export`;
    }

    const url = `${this._baseUrl}/optimove/email-parameters?brandId=${brandId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': '5da9e865199e577d21ff0f0b9460278cfbb84806679eb506b939'
      },
      credentials: 'include' // in case you're using Sitecore cookies for auth
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch email parameters from CMS`);
    }

    const data = await response.json();
    return {
      FromEmailAddresses: data.FromEmailAddresses,
      ReplyToAddresses: data.ReplyToAddresses
    };
  }

  async getMailingHtml(id: string, language: string, mailingSite: string): Promise<string> {
     // Build the exact Sitecore rendering URL you use in approach #2
  const url =
    `${this._env}/?sc_itemid=${encodeURIComponent(id)}&sc_lang=${encodeURIComponent(language)}&sc_mode=normal&sc_site=${encodeURIComponent(mailingSite)}&mailExportMode=true`;

  const resp = await fetch(url, {
    method: 'GET',
    mode: 'cors',
    credentials: 'include',               // only works if CORS allows credentials
    headers: {
      // ❗ Don’t set Content-Type on a GET
      'Accept': 'text/html,application/xhtml+xml,*/*'
    },
  });

  if (!resp.ok) {
    throw new Error(`Failed to fetch HTML: ${resp.status} ${resp.statusText}`);
  }

  // 🔑 RAW HTML (do NOT use response.json())
  const html = await resp.text();

  // Optional quick sanity checks before you pass to Optimove:
  if (!/^<!DOCTYPE html/i.test(html)) console.warn('No <!DOCTYPE html> found');
  if (!/<html[\s\S]*<\/html>/i.test(html)) console.warn('No enclosing <html>…</html> found');

  console.log('Fetched HTML:', html.slice(0, 100) + '...'); // Log first 100 chars for debugging

  return html.replace(/\uFEFF/g, ''); // strip BOM if present
  }

  async getEnvironmentSetting(): Promise<string> {
    console.log("[ApiClient] Calling Sitecore Export API with data:");

    const sitecoreExportUrl = '/sitecore/api/email-export/optimove-mapping/environment'; // ✅ Update if your route is different

    return fetch(sitecoreExportUrl, {
      method: 'GET'
    })
      .then(async (response) => {
        // if (!response.url) {
        //   const errorText = await response.text();
        //   console.error('[ApiClient] Settings not available for environment:', errorText);
        //   throw new Error(`Sitecore getEnvironmentSetting error: ${response.statusText}`);
        // }

        //console.log('[ApiClient] Settings available:', response.url);
        return await response.json();
      })
      .catch((error) => {
        console.error('[ApiClient] Sitecore getEnvironmentSetting error:', error);
        throw error;
      });
  }

}

// Singleton instance
export const optimoveApi = new OptimoveApiService();