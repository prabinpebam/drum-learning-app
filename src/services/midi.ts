/**
 * MIDI Service — Web MIDI API integration using webmidi v3.
 * Runs in the renderer process.
 */

import { WebMidi, type Input, type NoteMessageEvent, type ControlChangeMessageEvent } from 'webmidi';

export interface MidiNoteEvent {
  note: number;
  velocity: number;     // 0-127
  normalizedVelocity: number; // 0-1
  channel: number;      // 1-16
  timestamp: number;
  pad?: string;
  zone?: string;
}

export interface MidiCCEvent {
  controller: number;
  value: number;        // 0-127
  channel: number;
  timestamp: number;
}

export type MidiDeviceInfo = {
  id: string;
  name: string;
  manufacturer: string;
  connected: boolean;
};

type NoteListener = (event: MidiNoteEvent) => void;
type CCListener = (event: MidiCCEvent) => void;
type ConnectionListener = (connected: boolean, devices: MidiDeviceInfo[]) => void;

class MidiService {
  private enabled = false;
  private activeInput: Input | null = null;
  private noteListeners: NoteListener[] = [];
  private ccListeners: CCListener[] = [];
  private connectionListeners: ConnectionListener[] = [];
  private padMap: Record<number, { pad: string; zone: string }> = {};

  async enable(): Promise<boolean> {
    try {
      await WebMidi.enable({ sysex: false });
      this.enabled = true;

      WebMidi.addListener('connected', () => this.handleConnectionChange());
      WebMidi.addListener('disconnected', () => this.handleConnectionChange());

      this.handleConnectionChange();
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  disable(): void {
    this.detachInput();
    if (this.enabled) {
      WebMidi.disable();
      this.enabled = false;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getInputDevices(): MidiDeviceInfo[] {
    if (!this.enabled) return [];
    return WebMidi.inputs.map((input) => ({
      id: input.id,
      name: input.name,
      manufacturer: input.manufacturer,
      connected: input.connection === 'open',
    }));
  }

  attachInput(deviceId: string): boolean {
    if (!this.enabled) return false;

    this.detachInput();

    const input = WebMidi.getInputById(deviceId);
    if (!input) return false;

    this.activeInput = input;

    input.addListener('noteon', (e: NoteMessageEvent) => {
      const event: MidiNoteEvent = {
        note: e.note.number,
        velocity: e.note.rawAttack,
        normalizedVelocity: e.note.attack,
        channel: e.message.channel,
        timestamp: e.timestamp,
      };

      const mapping = this.padMap[event.note];
      if (mapping) {
        event.pad = mapping.pad;
        event.zone = mapping.zone;
      }

      this.noteListeners.forEach((fn) => fn(event));
    });

    input.addListener('controlchange', (e: ControlChangeMessageEvent) => {
      const event: MidiCCEvent = {
        controller: e.controller.number,
        value: e.rawValue ?? 0,
        channel: e.message.channel,
        timestamp: e.timestamp,
      };
      this.ccListeners.forEach((fn) => fn(event));
    });

    return true;
  }

  detachInput(): void {
    if (this.activeInput) {
      this.activeInput.removeListener();
      this.activeInput = null;
    }
  }

  getActiveInputName(): string | null {
    return this.activeInput?.name ?? null;
  }

  setPadMap(padMap: Record<number, { pad: string; zone: string }>): void {
    this.padMap = padMap;
  }

  onNote(listener: NoteListener): () => void {
    this.noteListeners.push(listener);
    return () => {
      this.noteListeners = this.noteListeners.filter((fn) => fn !== listener);
    };
  }

  onCC(listener: CCListener): () => void {
    this.ccListeners.push(listener);
    return () => {
      this.ccListeners = this.ccListeners.filter((fn) => fn !== listener);
    };
  }

  onConnectionChange(listener: ConnectionListener): () => void {
    this.connectionListeners.push(listener);
    return () => {
      this.connectionListeners = this.connectionListeners.filter((fn) => fn !== listener);
    };
  }

  private handleConnectionChange(): void {
    const devices = this.getInputDevices();
    const hasConnection = devices.length > 0;
    this.connectionListeners.forEach((fn) => fn(hasConnection, devices));
  }
}

// Singleton
export const midiService = new MidiService();
