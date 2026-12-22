// Runs a bot check with a time limit. If the check itself fails, let the enquiry through:
// losing a real client is worse than one spam message, and the firewall still limits repeats.
export async function looksLikeBot(check: () => Promise<{ isBot: boolean }>, ms = 4000): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error("timed out")), ms); });
    return (await Promise.race([check(), late])).isBot === true;
  } catch (e) {
    console.warn("Bot check unavailable, enquiry allowed:", e instanceof Error ? e.message.slice(0, 80) : "unknown");
    return false;
  } finally { clearTimeout(timer); }
}
