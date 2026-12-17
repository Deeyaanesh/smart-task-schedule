import { TestBed } from '@angular/core/testing';
import { Playback } from './playback';

describe('Playback', () => {
  let playback: Playback;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [Playback] });
    playback = TestBed.inject(Playback);
    playback.load(10);
  });

  it('starts playing from zero', () => {
    expect(playback.playing()).toBe(true);
    expect(playback.tick()).toBe(0);
  });

  it('pauses and moves to whole ticks when stepping', () => {
    playback.seek(3.4);
    playback.step(1);
    expect(playback.tick()).toBe(4);
    playback.step(-1);
    expect(playback.tick()).toBe(3);
    expect(playback.playing()).toBe(false);
  });

  it('stays inside the run', () => {
    playback.seek(99);
    expect(playback.tick()).toBe(10);
    expect(playback.finished()).toBe(true);
    playback.seek(0);
    playback.step(-1);
    expect(playback.tick()).toBe(0);
  });

  it('replays from the start once finished', () => {
    playback.seek(10);
    playback.play();
    expect(playback.tick()).toBe(0);
    expect(playback.playing()).toBe(true);
  });
});
