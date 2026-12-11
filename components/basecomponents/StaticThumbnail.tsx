import Image from 'next/image';
import { withBasePath } from 'utils/sitePaths';
import { originalPhotos, thumbnailPath, thumbnailSizes } from 'utils/thumbnails.cjs';

interface StaticThumbnailProps {
  src: string;
  width: keyof typeof thumbnailSizes;
  height: number;
  alt: string;
  className?: string;
  priority?: boolean;
}

export default function StaticThumbnail({ alt, src, width, priority, ...props }: StaticThumbnailProps) {
  if (process.env.NODE_ENV === 'development' || originalPhotos.includes(src)) {
    return <Image {...props} alt={alt} src={withBasePath(src)} width={width} priority={priority} />;
  }

  const [normal, highDensity] = thumbnailSizes[width].map((size) => withBasePath(thumbnailPath(src, size)));
  return (
    // The static build generates both responsive files before publication.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt}
      width={width}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      srcSet={`${normal} 1x, ${highDensity} 2x`}
      src={highDensity}
    />
  );
}
