// Saludo hablado del robot de Código Ámbar (reemplaza la sirena ambiente, que cansaba).
// Suena UNA vez por visita y después se queda en silencio. El botón de audio lo repite o lo calla.
// Los navegadores no dejan sonar audio sin un toque del usuario: si el intento automático
// se bloquea, el saludo sale con el primer toque en la página (por ejemplo «Ver catálogo»).

import saludoUrl from '../assets/audio/saludo-robot.mp3';

const GREETED_KEY = 'codigo-ambar-saludo-escuchado';
const MUTED_KEY = 'codigo-ambar-saludo-silenciado';

type Listener = (playing: boolean) => void;

const session = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string) => {
    try {
      sessionStorage.setItem(k, '1');
    } catch {
      /* modo privado */
    }
  },
};

class RobotVoice {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();
  private playing = false;

  private el(): HTMLAudioElement {
    if (!this.audio) {
      const a = new Audio(saludoUrl);
      a.preload = 'auto';
      a.volume = 0.9;
      const set = (v: boolean) => {
        this.playing = v;
        this.listeners.forEach((fn) => fn(v));
      };
      a.addEventListener('playing', () => set(true));
      a.addEventListener('pause', () => set(false));
      a.addEventListener('ended', () => set(false));
      this.audio = a;
    }
    return this.audio;
  }

  /** Reproduce el saludo desde el inicio. Devuelve false si el navegador lo bloqueó. */
  async play(): Promise<boolean> {
    const a = this.el();
    a.currentTime = 0;
    try {
      await a.play();
      session.set(GREETED_KEY);
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    this.audio?.pause();
  }

  isPlaying(): boolean {
    return this.playing;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** ¿Toca saludar automáticamente? (no ha sonado en esta visita y nadie lo calló) */
  shouldGreet(): boolean {
    return !session.get(GREETED_KEY) && !session.get(MUTED_KEY);
  }

  markMuted(): void {
    session.set(MUTED_KEY);
  }

  /**
   * Intenta saludar en cuanto se pueda: primero en automático y, si el navegador lo bloquea,
   * con el primer toque/tecla. Ignora toques sobre el propio botón de audio.
   */
  greetOnce(): () => void {
    if (!this.shouldGreet()) return () => {};
    let done = false;
    const cleanup = () => {
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
    const onGesture = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.('[data-voice-toggle]')) return;
      if (done || !this.shouldGreet()) return cleanup();
      done = true;
      cleanup();
      void this.play();
    };
    window.addEventListener('pointerdown', onGesture, true);
    window.addEventListener('keydown', onGesture, true);
    void this.play().then((ok) => {
      if (ok) {
        done = true;
        cleanup();
      }
    });
    return cleanup;
  }
}

export const robotVoice = new RobotVoice();
