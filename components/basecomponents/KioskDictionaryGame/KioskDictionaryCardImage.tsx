import { useCallback } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslation } from 'react-i18next';

/** Components */
import Image from 'next/image';

/** Hooks, Types, Utils */
import { Platform } from '@types';
import { Phrase } from 'utils/getDataUtils';
import { AudioPlayer } from '../../../utils/AudioPlayer';
import { useLanguage } from '../../../utils/useLanguageHook';
import { dictionaryAudioPlayAtom, dictionaryActivePhraseAtom } from 'components/basecomponents/Kiosk/atoms';
import { usePlatform } from 'utils/usePlatform';

const PLAY_ACTION_TRANSLATION_ID = 'utils.play';
const KIOSK_IMAGE_SIZES = '(max-width: 639px) 100vw, (max-width: 959px) 50vw, (max-width: 1399px) 33vw, 400px';

type KioskDictionaryCardImageProps = {
  phrase: Phrase;
  imageUrl: string | null;
  id?: string;
  isActive?: boolean;
};

const KioskDictionaryCardImage = ({ phrase, imageUrl, id, isActive }: KioskDictionaryCardImageProps) => {
  const { otherLanguage } = useLanguage();
  const { t } = useTranslation();
  const platform = usePlatform();

  const [isPlaying, setIsPlaying] = useAtom(dictionaryAudioPlayAtom);
  const setActivePhrase = useSetAtom(dictionaryActivePhraseAtom);

  const onClickDefaultImage = useCallback(() => {
    AudioPlayer.getInstance().playSrc(phrase.getSoundUrl(otherLanguage));
  }, [phrase, otherLanguage]);

  const onClickKioskImage = useCallback(async () => {
    if (isPlaying) return;
    setActivePhrase(phrase.getTranslation(otherLanguage));
    setIsPlaying(true);
    await AudioPlayer.getInstance().playSrc(phrase.getSoundUrl(otherLanguage));
    setIsPlaying(false);
  }, [isPlaying, setActivePhrase, phrase, otherLanguage, setIsPlaying]);

  const className =
    platform === Platform.KIOSK
      ? `block w-full aspect-[10/7] relative ${isActive ? 'bg-transparent' : 'bg-white'}`
      : 'block w-72 h-72 relative bg-white';
  const onClick = platform === Platform.KIOSK ? onClickKioskImage : onClickDefaultImage;
  const sizes = platform === Platform.KIOSK ? KIOSK_IMAGE_SIZES : '288px';

  return (
    <button className={className} onClick={onClick} aria-label={`${t(PLAY_ACTION_TRANSLATION_ID)} ${otherLanguage}`}>
      <Image id={id} src={imageUrl ?? ''} fill sizes={sizes} alt={phrase.getTranslation(otherLanguage)} />
    </button>
  );
};

export default KioskDictionaryCardImage;
