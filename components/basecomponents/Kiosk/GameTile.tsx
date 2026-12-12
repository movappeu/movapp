import { withBasePath } from 'utils/sitePaths';
import Image from 'next/image';
import Link from 'components/basecomponents/SiteLink';

import { convertToSlug } from '../../../utils/stringHelpers';

type GameTileProps = {
  name: string;
  image: string;
  title?: string;
};
const GameTile = ({ name, image, title }: GameTileProps) => {
  return (
    <Link href={`/kiosk/game/${convertToSlug(name)}`}>
      <div className="flex h-full flex-col items-center justify-center rounded-3xl bg-white p-4 drop-shadow-lg lg:rounded-[60px] lg:px-[71px] lg:py-[44px]">
        <Image
          src={withBasePath(`/images/kiosk/${image}`)}
          width={220}
          height={220}
          alt="Movapp logo"
          className="mb-4 h-auto w-full max-w-[220px]"
        />
        <span className="text-center text-base font-bold text-blue-700 lg:text-3xl lg:leading-9">{title}</span>
      </div>
    </Link>
  );
};

export default GameTile;
