import { getLinks } from "../data/links.js";
import { getSettings } from "../data/settings.js";

export async function chatRows(userId) {
  const links = await getLinks(userId);
  const rows = await Promise.all(
    links.map(async (link) => {
      const settings = await getSettings(link.id, link.type);
      if (settings.active === false) return null;
      return {
        ...link,
        on: settings.enabled && settings.delay > 0,
        delay: settings.delay,
      };
    }),
  );
  return rows.filter(Boolean);
}
