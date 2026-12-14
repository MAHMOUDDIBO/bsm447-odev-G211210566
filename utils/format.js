/**
 * Son bölüm tarihini "x gün önce" biçimine çevirir.
 */
export function gunOnce(tarih) {
  if (!tarih) {
    return 'Bilinmiyor';
  }
  const timestamp = new Date(tarih).getTime();
  if (Number.isNaN(timestamp)) {
    return 'Bilinmiyor';
  }
  const fark = Date.now() - timestamp;
  const gun = Math.floor(fark / (1000 * 60 * 60 * 24));
  if (gun <= 0) {
    return 'Bugün';
  }
  return `${gun} gün önce`;
}

/**
 * Saniye değerini mm:ss veya hh:mm:ss biçiminde döndürür.
 */
export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n) => String(n).padStart(2, '0');

  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}
