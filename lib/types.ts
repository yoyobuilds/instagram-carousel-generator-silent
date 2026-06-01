export interface WorkshopInput {
  title: string;
  instructor: string;
  date: string;
  venue: string;
  description: string;
  highlights: string;
  coverPhoto: string | null;
  detailPhotos: string[];
}

export interface SlideContent {
  heading: string;
  body: string;
}

export interface GeneratedContent {
  caption: string;
  hashtags: string[];
  slides: SlideContent[];
}
