export const config = {
  runtime: 'edge',
};

const database = [
  { id: "bukhari-1", title: "Sahih al-Bukhari 1", keywords: "actions intentions niyyah deeds motives", url: "https://sunnah.com" },
  { id: "muslim-1907", title: "Sahih Muslim 1907", keywords: "actions intentions niyyah deeds motives", url: "https://sunnah.com" },
  { id: "bukhari-8", title: "Sahih al-Bukhari 8", keywords: "five pillars islam shahada prayer zakat hajj fasting ramadan", url: "https://sunnah.com" },
  { id: "bukhari-3559", title: "Sahih al-Bukhari 3559", keywords: "best manners character akhlaq", url: "https://sunnah.com" },
  { id: "bukhari-6114", title: "Sahih al-Bukhari 6114", keywords: "strong anger angry control", url: "https://sunnah.com" },
  { id: "nawawi-1", title: "An-Nawawi's 40 Hadith 1", keywords: "intentions deeds emigration", url: "https://sunnah.com" }
];

export default async function handler(request) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const apiKey = request.headers.get('x-api-key') || new URL(request.url).searchParams.get('key');
  const masterKey = process.env.SAHIHFINDER_API_KEY;

  if (!apiKey || (!apiKey.startsWith('sf_hack_') && apiKey !== masterKey)) {
    return new Response(JSON.stringify({
      error: "Unauthorized",
      message: "Missing or invalid API key. Generate a hackathon key at ://sahihfinder.com"
    }), { status: 401, headers });
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get('q') || '').toLowerCase().trim();

  if (!query) {
    return new Response(JSON.stringify({
      status: "ok",
      version: "v1",
      usage: "GET /api/v1/search?q=intentions with header x-api-key"
    }), { status: 200, headers });
  }

  const results = database.filter(item =>
    item.title.toLowerCase().includes(query) || item.keywords.includes(query)
  ).map(({ id, title, url }) => ({ id, title, url }));

  return new Response(JSON.stringify({
    status: "success",
    count: results.length,
    results
  }), { status: 200, headers });
}
