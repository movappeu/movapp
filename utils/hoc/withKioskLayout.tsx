import type { ComponentType, FC } from 'react';
import { localizePath, withBasePath } from 'utils/sitePaths';
import { useLanguage } from 'utils/useLanguageHook';
import Image from 'next/image';
import { useRouter } from 'next/router';

import InactivityModal from 'components/basecomponents/Kiosk/InactivityModal';
import { useInactivityTimeout } from 'utils/useInactivityModal';

const withKioskLayout = <Props extends object>(Component: ComponentType<Props>) => {
  const COUNTDOWN_TIME = 30 * 1000; // How long should the countdown be
  const INACTIVITY_TIME = 5 * 60 * 1000; // How long should the user be inactive before the countdown starts

  const WrappedComponent: FC<Props> = (props) => {
    const router = useRouter();
    const { currentLanguage } = useLanguage();
    const { showModal, stayOnPage } = useInactivityTimeout(INACTIVITY_TIME, COUNTDOWN_TIME, localizePath('/kiosk', currentLanguage));

    return (
      <div className="grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] items-start gap-y-4 px-4 sm:px-8 min-[87.5rem]:grid-cols-[120px_minmax(0,1fr)_211px] min-[87.5rem]:grid-rows-[minmax(0,1fr)] min-[87.5rem]:gap-y-0 min-[87.5rem]:px-16">
        <button
          className="col-start-1 row-start-1 grid size-12 place-items-center rounded-xl bg-white p-3 drop-shadow-lg min-[87.5rem]:size-[120px] min-[87.5rem]:rounded-[32px] min-[87.5rem]:px-[30px] min-[87.5rem]:py-0"
          type="button"
          onClick={() => router.back()}
        >
          <Image src={withBasePath('/images/kiosk/arrow-back.svg')} width={60} height={120} alt="Back" />
        </button>
        <div className="movapp-kiosk-scrollbar col-span-2 row-start-2 h-full min-w-0 overflow-y-auto min-[87.5rem]:col-span-1 min-[87.5rem]:col-start-2 min-[87.5rem]:row-start-1">
          <div className="flex justify-center mb-10">
            <Component {...props} />
          </div>
        </div>
        <InactivityModal show={showModal} stayOnPage={stayOnPage} countdownTime={COUNTDOWN_TIME} />
        <Image
          src={withBasePath('/images/movapp-logo-kiosk.svg')}
          width={187}
          height={55}
          alt="Movapp logo"
          className="col-start-2 row-start-1 h-auto w-28 self-center justify-self-end min-[87.5rem]:col-start-3 min-[87.5rem]:w-[187px] min-[87.5rem]:self-start"
        />
      </div>
    );
  };

  return WrappedComponent;
};

export default withKioskLayout;
