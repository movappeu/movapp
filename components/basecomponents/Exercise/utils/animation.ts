import { animate } from 'animejs';

const animateAndWait = (ref: HTMLElement, parameters: Parameters<typeof animate>[1]) => {
  let resolveFinished: () => void = () => undefined;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });
  const instance = animate(ref, { ...parameters, onComplete: resolveFinished });
  return Object.assign(instance, { finished });
};

export const animation = {
  click: (ref: HTMLElement) =>
    animateAndWait(ref, {
      duration: 150,
      scale: 0.9,
      ease: 'inOutSine',
      alternate: true,
    }),
  selectCorrect: (ref: HTMLElement) =>
    animateAndWait(ref, {
      duration: 600,
      background: 'hsl(86, 100%, 50%)',
      ease: 'inOutSine',
    }),
  selectWrong: (ref: HTMLElement) =>
    animateAndWait(ref, {
      duration: 600,
      background: 'hsl(0, 0%, 80%)',
      ease: 'inOutSine',
    }),
  breathe: (ref: HTMLElement) =>
    animateAndWait(ref, {
      duration: 600,
      opacity: 0.7,
      ease: 'inOutSine',
      alternate: true,
      loop: true,
    }),
  fade: (ref: HTMLElement, duration = 600, delay = 0) =>
    animateAndWait(ref, {
      duration,
      delay,
      opacity: 0,
      ease: 'inOutSine',
    }),
  show: (ref: HTMLElement, duration = 600, delay = 0) =>
    animateAndWait(ref, {
      duration,
      delay,
      opacity: 1,
      ease: 'inOutSine',
    }),
  diminish: (ref: HTMLElement, duration = 600, delay = 0) =>
    animateAndWait(ref, {
      duration,
      delay,
      scale: 0,
      ease: 'inOutSine',
    }),
  grow: (ref: HTMLElement, duration = 600, delay = 0) =>
    animateAndWait(ref, {
      duration,
      delay,
      scale: [0, 1],
      ease: 'inOutSine',
    }),
};
