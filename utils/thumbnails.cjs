// Use the original Next image widths for 1x and 2x displays.
const thumbnailSizes = { 248: [256, 640], 400: [640, 828] };
const thumbnailPath = (source, width) => `/thumbnails${source}-${width}.webp`;

// The original optimizer serves these CMYK JPEGs without resizing.
const originalPhotos = ['/kids/dvanact-mesicku.jpg', '/kids/kolobok.jpg'];

module.exports = { thumbnailSizes, thumbnailPath, originalPhotos };
