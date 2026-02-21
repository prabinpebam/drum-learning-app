import { describe, it, expect } from 'vitest';
import { IPC_CHANNELS } from '../../../src/types/ipc-channels';

describe('IPC Channels', () => {
  it('should define settings channels', () => {
    expect(IPC_CHANNELS.SETTINGS_GET).toBe('settings:get');
    expect(IPC_CHANNELS.SETTINGS_SAVE).toBe('settings:save');
  });

  it('should define MIDI channels', () => {
    expect(IPC_CHANNELS.MIDI_LIST_DEVICES).toBe('midi:list-devices');
  });

  it('should define practice channels', () => {
    expect(IPC_CHANNELS.PRACTICE_SAVE_SESSION).toBe('practice:save-session');
    expect(IPC_CHANNELS.PRACTICE_GET_HISTORY).toBe('practice:get-history');
  });

  it('should define video channels', () => {
    expect(IPC_CHANNELS.VIDEOS_GET_PLAYLIST).toBe('videos:get-playlist');
    expect(IPC_CHANNELS.VIDEOS_SAVE_PLAYLIST).toBe('videos:save-playlist');
  });

  it('should define lesson channels', () => {
    expect(IPC_CHANNELS.LESSON_GENERATE).toBe('lesson:generate');
    expect(IPC_CHANNELS.LESSON_CHUNK).toBe('lesson:chunk');
  });

  it('should have unique channel names', () => {
    const values = Object.values(IPC_CHANNELS);
    const unique = new Set(values);
    expect(unique.size).toBe(values.length);
  });

  it('should follow domain:action naming convention', () => {
    const values = Object.values(IPC_CHANNELS);
    values.forEach((channel) => {
      expect(channel).toMatch(/^[a-z]+:[a-z][-a-z]*$/);
    });
  });
});
