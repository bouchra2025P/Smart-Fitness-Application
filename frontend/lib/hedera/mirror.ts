export async function fetchTopicMessages(topicId: string, limit = 10) {
  const MIRROR = process.env.NEXT_PUBLIC_MIRROR_NODE_URL || "https://testnet.mirrornode.hedera.com";

  const url = `${MIRROR}/api/v1/topics/${topicId}/messages?limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Mirror node error ${res.status}`);
  return res.json();
}

export function decodeMessageBase64(b64: string) {
  try {
    // browser-safe base64 decode
    const txt = typeof window !== 'undefined' ? window.atob(b64) : Buffer.from(b64, 'base64').toString('utf-8');
    try {
      return JSON.parse(txt);
    } catch (_) {
      return txt;
    }
  } catch (err) {
    return b64;
  }
}
