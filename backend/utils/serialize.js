const getBaseUrl = (req) => `${req.protocol}://${req.get('host')}`;

const serializeSparePart = (part, req) => {
  const baseUrl = getBaseUrl(req);
  const obj = part.toObject ? part.toObject() : part;
  return {
    ...obj,
    images: (obj.images || []).map((image) => ({
      _id: image._id,
      filename: image.filename,
      url: image.url && (image.url.startsWith('http') || image.url.startsWith('assets/'))
        ? image.url
        : `${baseUrl}/uploads/${image.filename}`,
      alt: image.alt || obj.name,
      imageId: image.imageId || '',
      displayUrl: image.displayUrl || image.url || '',
      thumbUrl: image.thumbUrl || '',
      deleteUrl: image.deleteUrl || '',
      provider: image.provider || '',
    })),
  };
};

module.exports = { getBaseUrl, serializeSparePart };
