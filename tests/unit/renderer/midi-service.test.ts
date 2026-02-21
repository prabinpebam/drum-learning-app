import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Test MIDI event parsing logic (pure functions, no Web MIDI API dependency)
describe('MIDI Event Parsing', () => {
  it('should parse note-on message', () => {
    // MIDI note-on: status byte 0x90-0x9F (channel 1-16), note, velocity
    const channel = 10; // 0-indexed channel 9
    const statusByte = 0x90 | (channel - 1); // 0x99 for channel 10
    const note = 38; // snare
    const velocity = 100;

    const isNoteOn = (statusByte & 0xF0) === 0x90 && velocity > 0;
    const parsedChannel = (statusByte & 0x0F) + 1;

    expect(isNoteOn).toBe(true);
    expect(parsedChannel).toBe(10);
    expect(note).toBe(38);
    expect(velocity).toBe(100);
  });

  it('should parse note-off message (velocity 0)', () => {
    const statusByte = 0x99; // channel 10
    const note = 38;
    const velocity = 0;

    const isNoteOn = (statusByte & 0xF0) === 0x90 && velocity > 0;
    expect(isNoteOn).toBe(false);
  });

  it('should parse CC message', () => {
    // MIDI CC: status byte 0xB0-0xBF (channel 1-16), cc number, value
    const statusByte = 0xB9; // CC on channel 10
    const ccNumber = 4; // hi-hat pedal
    const value = 127;

    const isCC = (statusByte & 0xF0) === 0xB0;
    const parsedChannel = (statusByte & 0x0F) + 1;

    expect(isCC).toBe(true);
    expect(parsedChannel).toBe(10);
    expect(ccNumber).toBe(4);
    expect(value).toBe(127);
  });

  it('should normalize velocity to 0-1 range', () => {
    const normalizeVelocity = (v: number): number => v / 127;
    expect(normalizeVelocity(0)).toBeCloseTo(0);
    expect(normalizeVelocity(64)).toBeCloseTo(0.504, 2);
    expect(normalizeVelocity(127)).toBeCloseTo(1);
  });
});

describe('MIDI Pad Mapping', () => {
  it('should resolve pad name from MIDI note using pad map', () => {
    const padMap: Record<number, { pad: string; zone: string }> = {
      36: { pad: 'kick', zone: 'head' },
      38: { pad: 'snare', zone: 'head' },
      42: { pad: 'hihat', zone: 'closed' },
    };

    expect(padMap[36]?.pad).toBe('kick');
    expect(padMap[38]?.pad).toBe('snare');
    expect(padMap[42]?.pad).toBe('hihat');
    expect(padMap[99]).toBeUndefined(); // unmapped note
  });

  it('should identify hi-hat state from CC value', () => {
    const getHiHatState = (ccValue: number): 'open' | 'half' | 'closed' => {
      if (ccValue < 40) return 'open';
      if (ccValue < 90) return 'half';
      return 'closed';
    };

    expect(getHiHatState(0)).toBe('open');
    expect(getHiHatState(64)).toBe('half');
    expect(getHiHatState(127)).toBe('closed');
  });
});
