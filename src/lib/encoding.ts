import base64js from 'base64-js';

export function base64Encode(str: string) {
  const bytes = new TextEncoder().encode(str);
  return base64js.fromByteArray(bytes);
}

export function base64Decode(str: string, encoding: string = 'utf-8') {
  const bytes = base64js.toByteArray(str);
  return new TextDecoder(encoding).decode(bytes);
}
