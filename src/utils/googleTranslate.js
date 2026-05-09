
// src/utils/googleTranslate.js
const API_KEY = 'AIzaSyAhXfyT5xoJWeX--9Z2fXLMMpl1SIwZgkg';
export async function googleTranslate({ text, source = 'en', target = 'ta' }) {
  const url = `https://translation.googleapis.com/language/translate/v2?key=${API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, source, target, format: "text" })
  });
  const data = await res.json();
  return data.data?.translations?.[0]?.translatedText || text;
}
