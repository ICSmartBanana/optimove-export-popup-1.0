import { useQuery } from "@tanstack/react-query";
import { buildMailingHtmlUrl } from "@/lib/sitecoreUrlBuilder";

export function useMailingHtml(
  mailingItemId: string,
  languageCode: string,
  version = 1,
  site = "website"
) {
  return useQuery<string>({
    queryKey: ["mailing-html", mailingItemId, languageCode, version, site],
    enabled: !!mailingItemId && !!languageCode,
    queryFn: async () => {
      const url = await buildMailingHtmlUrl(mailingItemId, languageCode, version, site);
      const resp = await fetch(url, { credentials: "include" });
      if (!resp.ok) throw new Error(`Preview HTTP ${resp.status}`);
      return resp.text();
    },
  });
}
