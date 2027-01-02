import emptyArt from './assets/states/empty-480.webp';
import noResultsArt from './assets/states/no-results-480.webp';
import notFoundArt from './assets/states/not-found-480.webp';
import saveFailedArt from './assets/states/save-failed-480.webp';

export type StateIllustrationKind = 'empty' | 'no-results' | 'not-found' | 'save-failed';

const illustrations: Record<StateIllustrationKind, { src: string; width: number; height: number }> = {
  empty: { src: emptyArt, width: 480, height: 600 },
  'no-results': { src: noResultsArt, width: 480, height: 600 },
  'not-found': { src: notFoundArt, width: 480, height: 600 },
  'save-failed': { src: saveFailedArt, width: 480, height: 600 },
};

export function StateIllustration({ kind }: { kind: StateIllustrationKind }) {
  const art = illustrations[kind];
  return (
    <div className="state-illustration" aria-hidden="true">
      <img
        src={art.src}
        width={art.width}
        height={art.height}
        alt=""
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
