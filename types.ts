
export interface AttachedFile {
  name: string;
  type: string;
  base64: string;
}

export interface IndexCard {
  front: string;
  back: string;
}

export interface Suggestion {
  originalText: string;
  suggestion: string;
}

export enum GenerationMode {
  Summary = 'summary',
  IndexCards = 'index-cards'
}
