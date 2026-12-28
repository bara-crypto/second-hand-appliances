const UPLOAD_URL = process.env.IMGBB_UPLOAD_URL || 'https://api.imgbb.com/1/upload';
const TIMEOUT_MS = 20000;

const getApiKey = () => {
  const key = (process.env.IMGBB_API_KEY || '').trim();
  if (!key || key.includes('replace_with')) {
    throw new Error('IMGBB_API_KEY is not configured. Add it to backend/.env.');
  }
  return key;
};

const uploadImageToImgbb = async (file, options = {}) => {
  const apiKey = getApiKey();
  const filename = options.filename || file.originalname || 'spare-part-image';
  const alt = options.alt || '';
  const buffer = Buffer.isBuffer(file) ? file : file.buffer;
  const mimeType = (file.mimetype || 'image/jpeg').toLowerCase();

  if (!buffer || !buffer.length) {
    throw new Error('Image file is empty.');
  }

  const form = new FormData();
  form.append('image', new Blob([buffer], { type: mimeType }), filename);
  form.append('name', filename.replace(/\.[^.]+$/, '').slice(0, 100));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${UPLOAD_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
  } catch (error) {
    throw new Error(`ImgBB upload failed: ${error.name === 'AbortError' ? 'request timed out' : error.message}`);
  } finally {
    clearTimeout(timer);
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.success || !body.data?.url) {
    const detail = body.error?.message || body.message || `HTTP ${response.status}`;
    throw new Error(`ImgBB upload failed: ${detail}`);
  }

  const data = body.data;
  return {
    filename: data.id || filename,
    imageId: data.id || '',
    url: data.url,
    displayUrl: data.display_url || data.url,
    deleteUrl: data.delete_url || '',
    thumbUrl: data.thumb?.url || '',
    alt,
  };
};

const deleteImgbbImage = async (deleteUrl) => {
  if (!deleteUrl || typeof deleteUrl !== 'string') return;
  let parsed;
  try {
    parsed = new URL(deleteUrl);
  } catch {
    return;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'api.imgbb.com') return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(deleteUrl, { method: 'GET', signal: controller.signal });
    if (!response.ok) {
      console.warn(`ImgBB delete returned HTTP ${response.status}`);
    }
  } catch (error) {
    console.warn(`ImgBB delete failed: ${error.message}`);
  } finally {
    clearTimeout(timer);
  }
};

module.exports = { uploadImageToImgbb, deleteImgbbImage };
