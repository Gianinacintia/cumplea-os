export type SceneId = 'welcome' | 'candles' | 'letter';

export type MusicSourceType = 'unconfigured' | 'mp3' | 'youtube';

export interface MusicConfiguration {
  sourceType: MusicSourceType;
  title: string;
  subtitle: string;
  mp3Url: string;
  youtubeUrl: string;
}

export interface ConfettiBurstRequest {
  id: number;
  xRatio?: number;
  yRatio?: number;
  count?: number;
}
