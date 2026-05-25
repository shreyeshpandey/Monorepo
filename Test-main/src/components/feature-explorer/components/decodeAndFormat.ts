// Utility to decode HTML entities and format line breaks for display
export function decodeAndFormat(text: string): string {
  if (!text) {
    return '';
  }
  // Decode HTML entities
  const txt = document.createElement('textarea');
  txt.innerHTML = text;
  let decoded = txt.value;
  // Replace <br>, <br/>, <br /> with \n for consistency
    decoded = decoded.replace(/<br\s*\/?>/gi, '\n');
  // Replace \n with <br /> for rendering
  return decoded.replace(/\n/g, '<br />');
}
