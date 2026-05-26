export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';
export type Gender = 'm' | 'f' | null;

export interface Word {
  id: string;
  word: string;
  translation_pt: string;
  audio_url: string | null;
  image_url: string | null;
  gender: Gender;
  difficulty: 1 | 2 | 3;
  cefr_level: CefrLevel;
  tags: string[];
  theme: string;
  created_at: string;
}
