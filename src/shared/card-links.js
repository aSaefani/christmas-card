window.cardLinks = (() => {
  // A fragment stays in the browser. Base64url transports UTF-8, it is not encryption.
  function pack(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  // UTF-8 never contains 255. Use it to mark a bounded copy from earlier bytes.
  function shortLink(publicBase, type, data) {
    const raw = pack(data);
    const normal = publicBase + '#' + type + '.' + raw;
    if (normal.length < 850) return normal;
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    const out = [],
      seen = new Map();
    for (let i = 0; i < bytes.length; ) {
      const key = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      const last = seen.get(key);
      seen.set(key, i);
      let n = 0;
      if (last !== undefined) {
        while (n < 255 && i + n < bytes.length && bytes[last + n] === bytes[i + n]) n++;
      }
      if (n > 4) {
        out.push(255, n, (i - last) >> 8, (i - last) & 255);
        i += n;
      } else out.push(bytes[i++]);
    }
    if (out.length >= bytes.length) return normal;
    return (
      publicBase +
      '#z' +
      type.slice(1) +
      '.' +
      btoa(String.fromCharCode(...out))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
    );
  }

  function expand(bytes) {
    const out = [];
    for (let i = 0; i < bytes.length; ) {
      const b = bytes[i++];
      if (b !== 255) out.push(b);
      else {
        const size = bytes[i++],
          offset = (bytes[i++] << 8) | bytes[i++];
        if (!size || !offset || offset > out.length || i > bytes.length)
          throw Error('Invalid reference');
        for (let j = 0; j < size; j++) out.push(out[out.length - offset]);
      }
      if (out.length > 32000) throw Error('Invalid length');
    }
    return new Uint8Array(out);
  }

  function unpack(hash, type, size) {
    const compressed = type[0] === 'k' && hash.startsWith('#z' + type.slice(1) + '.');
    if (compressed) hash = '#' + type + hash.slice(3);
    if (
      hash.length > 43000 ||
      !hash.startsWith('#' + type + '.') ||
      !/^[A-Za-z0-9_-]+$/.test(hash.slice(4))
    )
      return null;
    try {
      const bytes = Uint8Array.from(
        atob(hash.slice(4).replace(/-/g, '+').replace(/_/g, '/')),
        (c) => c.charCodeAt(0),
      );
      const data = JSON.parse(
        new TextDecoder('utf-8', { fatal: true }).decode(compressed ? expand(bytes) : bytes),
      );
      return Array.isArray(data) && data.length === size && data.every((v) => typeof v === 'string')
        ? data
        : null;
    } catch {
      return null;
    }
  }
  return { pack, shortLink, unpack };
})();
