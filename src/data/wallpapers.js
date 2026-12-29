import sequoiaImg from '../assets/images/macos_wallpaper_sequoia_1798557707573.jpg';
import sonomaImg from '../assets/images/macos_wallpaper_sonoma_1798557708244.jpg';
import desertImg from '../assets/images/macos_wallpaper_desert_1798557707685.jpg';
import auroraImg from '../assets/images/macos_wallpaper_aurora_1798557709093.jpg';
import lofiDeskImg from '../assets/images/album_lofi_desk_1798557709296.jpg';
import synthHorizonImg from '../assets/images/album_synth_horizon_1798557709922.jpg';

export const ALBUM_ART = {
  lofiDesk: lofiDeskImg,
  synthHorizon: synthHorizonImg,
};

export const WALLPAPERS = [
  {
    id: 'sequoia',
    name: 'Sequoia Dark',
    category: 'Dynamic',
    src: sequoiaImg,
    fallback: 'linear-gradient(135deg, #090b10 0%, #141c2f 52%, #0a0c12 100%)',
  },
  {
    id: 'sonoma',
    name: 'Sonoma Coast',
    category: 'Landscape',
    src: sonomaImg,
    fallback: 'linear-gradient(160deg, #1b3453 0%, #2b3f4f 55%, #16222c 100%)',
  },
  {
    id: 'desert',
    name: 'Mojave Dusk',
    category: 'Landscape',
    src: desertImg,
    fallback: 'linear-gradient(180deg, #12213d 0%, #2f3b52 58%, #5b483b 100%)',
  },
  {
    id: 'aurora',
    name: 'Nordic Aurora',
    category: 'Landscape',
    src: auroraImg,
    fallback: 'linear-gradient(160deg, #081219 0%, #123333 50%, #091518 100%)',
  },
  {
    id: 'midnight',
    name: 'Midnight Graphite',
    category: 'Minimal',
    src: null,
    fallback: 'radial-gradient(ellipse at 25% 20%, #263147 0%, #11151d 55%, #07080b 100%)',
  },
  {
    id: 'daylight',
    name: 'Studio Silver',
    category: 'Minimal',
    src: null,
    fallback: 'linear-gradient(145deg, #d7dde8 0%, #bfc9da 48%, #e6eaf2 100%)',
  },
];

export const getWallpaperById = (id) =>
  WALLPAPERS.find((w) => w.id === id) || WALLPAPERS[0];
