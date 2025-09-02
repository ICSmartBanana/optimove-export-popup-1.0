export interface Brand {
  code: string;
  name: string;
  description?: string;
}

export interface Product {
  code: string;
  name: string;
  description?: string;
}

export interface Mapping {
  brandCode: string;
  productCode: string;
  mailingSite: string;
  replyTo: string;
  fromAddress: string;
  optimoveBrandId: number;
  folderId: number;
  emailIds: string[];
  defaultLanguage: string;
}

export interface MailingItem {
  id: string;
  name: string;
  mailingSite: string;
  templateId?: string;
  path: string;
  lastModified: string;
  isActive: boolean;
  subject: string;
  version: number;
  replyToAddress: string;
  fromAddress: string;
  mailType: string;
  html: string;
}

export interface Language {
  code: string;
  name: string;
  displayName: string;
  isDefault: boolean;
}

export interface CombinationGridRow {
  id: string;
  mailingItem: MailingItem;
  selectedLanguages: Language[];
  isExpanded: boolean;
}

export interface ExportRequest {
  mailingItemId: string;
  templateName: string;
  subject: string;
  html: string;
  plainText: string;
  fromName: string;
  replyToAddressID: number;
  fromEmailAddressID: number;
  folderID: number;
  brandId: number;
  language: string;
  mailingSite: string;
  brandName: string;
  productName: string;
  mailType: string;
  defaultLanguage: string;
}

export interface ExportResponse {
  success: boolean;
  templateId?: string;
  message: string;
  //isUpdate: boolean;
}

export interface OptimoveState {
  selectedBrand: Brand | null;
  selectedProduct: Product | null;
  selectedMailingItems: MailingItem[];
  mapping: Mapping | null;
  combinations: CombinationGridRow[];
  isLoading: boolean;
  error: string | null;
}

export interface EmailAddress {
  Id: number;
  Email: string;
}

export interface EmailParametersResponse {
  FromEmailAddresses: EmailAddress[];
  ReplyToAddresses: EmailAddress[];

  // new (align with your backend casing)
  AllowedKeys?: string[];
  AllowedTransforms?: string[];       // e.g., ["TRANS","TITLE_CASE","UPPER","LOWER"]
  FunctionTokens?: string[];          // e.g., ["CURRENT_DATE","CURRENT_TIME","TOMORROW_DATE"]

  // optional defaults/flags (add/remove if your API provides them)
  DefaultFromEmailId?: number | null;
  DefaultReplyToId?: number | null;
  EnableKeyValidation?: boolean;
  EnableFunctionValidation?: boolean;
}

