/** Only explicit HTTPS web references; parsing never requests or previews the URL. */
export function purchaseLinkUrl(value: string): URL | undefined {
  const input = value.trim();
  if (!/^https:\/\//i.test(input) || /[\u0000-\u0020\u007f\\]/.test(input))
    return undefined;
  // Even empty userinfo is misleading in a store reference.
  const authority = input.slice(input.indexOf('//') + 2).split(/[/?#]/, 1)[0];
  if (!authority || authority.includes('@')) return undefined;
  try {
    const url = new URL(input);
    if (
      url.protocol !== 'https:' ||
      !url.hostname ||
      url.username ||
      url.password
    )
      return undefined;
    return url;
  } catch {
    return undefined;
  }
}
