import {useCallback, useEffect, useRef} from 'react';
import Sound from 'react-native-sound';

// Sonido del tachón (lottopay usaba expo-audio con el mismo archivo).
// android/app/src/main/res/raw/scribble.mp3
export default function useScribbleSound() {
  const sonido = useRef(null);

  useEffect(() => {
    const s = new Sound('scribble.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        sonido.current = null;
      }
    });
    sonido.current = s;
    return () => s.release();
  }, []);

  return useCallback(() => {
    const s = sonido.current;
    if (!s || !s.isLoaded()) {
      return;
    }
    // Desde el inicio aunque siga sonando el anterior (seekTo(0) + play).
    s.stop(() => s.play());
  }, []);
}
