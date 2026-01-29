/**
 * Audio Store - Manages game sounds and music settings
 * 
 * This store manages audio settings and provides the interface for audio control.
 * Actual audio playback is handled separately by the audio service.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// =============================================================================
// TYPES
// =============================================================================

export type SoundName = 
  | 'cardPlay'
  | 'cardDraw'
  | 'damage'
  | 'lifeGain'
  | 'tap'
  | 'untap'
  | 'attack'
  | 'block'
  | 'victory'
  | 'defeat'
  | 'turnStart'
  | 'phaseChange'
  | 'button';

export type MusicTrack = 
  | 'menu'
  | 'battle'
  | 'victory'
  | 'defeat';

export type SoundRegistry = Partial<Record<SoundName, boolean>>;

export interface AudioSettings {
  masterVolume: number; // 0-1
  musicVolume: number; // 0-1
  sfxVolume: number; // 0-1
  isMuted: boolean;
  isMusicEnabled: boolean;
  areSfxEnabled: boolean;
}

export interface PlaySoundOptions {
  volume?: number; // 0-1, overrides sfxVolume if provided
  loop?: boolean;
}

export interface PlayMusicOptions {
  volume?: number; // 0-1, overrides musicVolume if provided
  loop?: boolean;
  fadeIn?: number; // duration in ms
}

// =============================================================================
// STORE
// =============================================================================

interface AudioStore extends AudioSettings {
  // Sound registry
  soundRegistry: SoundRegistry;
  currentMusicTrack: MusicTrack | null;
  isMusicPlaying: boolean;
  
  // Volume controls
  setMasterVolume: (volume: number) => void;
  setMusicVolume: (volume: number) => void;
  setSfxVolume: (volume: number) => void;
  
  // Mute controls
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  
  // Feature toggles
  toggleMusic: () => void;
  setMusicEnabled: (enabled: boolean) => void;
  toggleSfx: () => void;
  setSfxEnabled: (enabled: boolean) => void;
  
  // Sound registry
  registerSound: (soundName: SoundName) => void;
  unregisterSound: (soundName: SoundName) => void;
  isSoundRegistered: (soundName: SoundName) => boolean;
  
  // Audio playback interface
  playSound: (soundName: SoundName, options?: PlaySoundOptions) => void;
  playMusic: (trackName: MusicTrack, options?: PlayMusicOptions) => void;
  stopMusic: () => void;
  pauseMusic: () => void;
  resumeMusic: () => void;
  
  // Persistence
  loadAudioSettings: () => Promise<void>;
  saveAudioSettings: () => Promise<void>;
  resetAudioSettings: () => void;
}

export const useAudioStore = create<AudioStore>()(
  persist(
    (set, get) => ({
      // Initial state
      masterVolume: 0.8,
      musicVolume: 0.6,
      sfxVolume: 0.7,
      isMuted: false,
      isMusicEnabled: true,
      areSfxEnabled: true,
      soundRegistry: {},
      currentMusicTrack: null,
      isMusicPlaying: false,
      
      // Volume controls
      setMasterVolume: (volume) => {
        const clampedVolume = Math.max(0, Math.min(1, volume));
        set({ masterVolume: clampedVolume });
      },
      
      setMusicVolume: (volume) => {
        const clampedVolume = Math.max(0, Math.min(1, volume));
        set({ musicVolume: clampedVolume });
      },
      
      setSfxVolume: (volume) => {
        const clampedVolume = Math.max(0, Math.min(1, volume));
        set({ sfxVolume: clampedVolume });
      },
      
      // Mute controls
      toggleMute: () => {
        set((state) => ({ isMuted: !state.isMuted }));
      },
      
      setMuted: (muted) => {
        set({ isMuted: muted });
      },
      
      // Feature toggles
      toggleMusic: () => {
        set((state) => ({ isMusicEnabled: !state.isMusicEnabled }));
      },
      
      setMusicEnabled: (enabled) => {
        set({ isMusicEnabled: enabled });
        if (!enabled) {
          get().stopMusic();
        }
      },
      
      toggleSfx: () => {
        set((state) => ({ areSfxEnabled: !state.areSfxEnabled }));
      },
      
      setSfxEnabled: (enabled) => {
        set({ areSfxEnabled: enabled });
      },
      
      // Sound registry
      registerSound: (soundName) => {
        set((state) => ({
          soundRegistry: {
            ...state.soundRegistry,
            [soundName]: true,
          } as SoundRegistry,
        }));
      },
      
      unregisterSound: (soundName) => {
        set((state) => {
          const newRegistry = { ...state.soundRegistry } as SoundRegistry;
          delete newRegistry[soundName];
          return { soundRegistry: newRegistry };
        });
      },
      
      isSoundRegistered: (soundName) => {
        return (get().soundRegistry[soundName] ?? false) === true;
      },
      
      // Audio playback interface
      playSound: (soundName, options) => {
        const state = get();
        
        // Check if sound is enabled
        if (state.isMuted || !state.areSfxEnabled) {
          return;
        }
        
        // Check if sound is registered
        if (!state.isSoundRegistered(soundName)) {
          console.warn(`Sound "${soundName}" is not registered`);
          return;
        }
        
        // Calculate effective volume
        const baseVolume = options?.volume ?? state.sfxVolume;
        const effectiveVolume = baseVolume * state.masterVolume;
        
        // Emit event for audio service to handle actual playback
        // This is a placeholder - the audio service will listen for this
        const event = new CustomEvent('playSound', {
          detail: {
            soundName,
            volume: effectiveVolume,
            loop: options?.loop ?? false,
          },
        });
        
        if (typeof window !== 'undefined') {
          window.dispatchEvent(event);
        }
      },
      
      playMusic: (trackName, options) => {
        const state = get();
        
        // Check if music is enabled
        if (state.isMuted || !state.isMusicEnabled) {
          return;
        }
        
        // Calculate effective volume
        const baseVolume = options?.volume ?? state.musicVolume;
        const effectiveVolume = baseVolume * state.masterVolume;
        
        // Update state
        set({
          currentMusicTrack: trackName,
          isMusicPlaying: true,
        });
        
        // Emit event for audio service to handle actual playback
        const event = new CustomEvent('playMusic', {
          detail: {
            trackName,
            volume: effectiveVolume,
            loop: options?.loop ?? true,
            fadeIn: options?.fadeIn ?? 0,
          },
        });
        
        if (typeof window !== 'undefined') {
          window.dispatchEvent(event);
        }
      },
      
      stopMusic: () => {
        set({
          currentMusicTrack: null,
          isMusicPlaying: false,
        });
        
        // Emit event for audio service
        const event = new CustomEvent('stopMusic', {});
        
        if (typeof window !== 'undefined') {
          window.dispatchEvent(event);
        }
      },
      
      pauseMusic: () => {
        set({ isMusicPlaying: false });
        
        // Emit event for audio service
        const event = new CustomEvent('pauseMusic', {});
        
        if (typeof window !== 'undefined') {
          window.dispatchEvent(event);
        }
      },
      
      resumeMusic: () => {
        set({ isMusicPlaying: true });
        
        // Emit event for audio service
        const event = new CustomEvent('resumeMusic', {});
        
        if (typeof window !== 'undefined') {
          window.dispatchEvent(event);
        }
      },
      
      // Persistence
      loadAudioSettings: async () => {
        try {
          const settings = await AsyncStorage.getItem('mtg-audio-settings');
          if (settings) {
            const parsed = JSON.parse(settings);
            set({
              masterVolume: parsed.masterVolume ?? 0.8,
              musicVolume: parsed.musicVolume ?? 0.6,
              sfxVolume: parsed.sfxVolume ?? 0.7,
              isMuted: parsed.isMuted ?? false,
              isMusicEnabled: parsed.isMusicEnabled ?? true,
              areSfxEnabled: parsed.areSfxEnabled ?? true,
            });
          }
        } catch (error) {
          console.error('Failed to load audio settings:', error);
        }
      },
      
      saveAudioSettings: async () => {
        try {
          const state = get();
          const settings: AudioSettings = {
            masterVolume: state.masterVolume,
            musicVolume: state.musicVolume,
            sfxVolume: state.sfxVolume,
            isMuted: state.isMuted,
            isMusicEnabled: state.isMusicEnabled,
            areSfxEnabled: state.areSfxEnabled,
          };
          await AsyncStorage.setItem('mtg-audio-settings', JSON.stringify(settings));
        } catch (error) {
          console.error('Failed to save audio settings:', error);
        }
      },
      
      resetAudioSettings: () => {
        set({
          masterVolume: 0.8,
          musicVolume: 0.6,
          sfxVolume: 0.7,
          isMuted: false,
          isMusicEnabled: true,
          areSfxEnabled: true,
        });
      },
    }),
    {
      name: 'mtg-audio-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        masterVolume: state.masterVolume,
        musicVolume: state.musicVolume,
        sfxVolume: state.sfxVolume,
        isMuted: state.isMuted,
        isMusicEnabled: state.isMusicEnabled,
        areSfxEnabled: state.areSfxEnabled,
      }),
    }
  )
);

export default useAudioStore;
