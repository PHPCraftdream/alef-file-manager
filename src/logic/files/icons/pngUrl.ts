/** A data URL of the PNG bytes. */
export function pngUrl(png: Uint8Array): string {
  let binary = '';
  for (let at = 0; at < png.length; at += 0x8000) binary += String.fromCharCode(...png.subarray(at, at + 0x8000));
  return `data:image/png;base64,${btoa(binary)}`;
}
