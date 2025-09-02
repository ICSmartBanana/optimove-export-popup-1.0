import { optimoveApi } from "@/services/optimoveApi"; // or wherever your client is
import { get } from "http";

// Build the Sitecore preview URL for an item in the current environment.
export async function buildMailingHtmlUrl(
  itemId: string,
  language: string,
  version = 1,
  site = "website" // or your default: mailing.bwin.com
) {
  // get base CMS URL from server (or fall back to env)
  const baseCmsUrl =await optimoveApi.getEnvironmentSetting();
    
  const qs = new URLSearchParams({
    sc_itemid: itemId,
    sc_lang: language,
    //sc_version: version.toString(),
    sc_mode: "preview",
    //sc_site: site,
    mailExportMode: "true",
  });


  console.log(`${baseCmsUrl}/?${qs.toString()}`);


  return `${baseCmsUrl}/?${qs.toString()}`;
}
