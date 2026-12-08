export interface ChapterRow {
  id: number;
  display_order: number;
  title: string;
  summary: string;
  duration: string;
  difficulty: string;
  icon: string;
  is_published: boolean;
}

export type ChapterCatalogState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; chapters: ChapterRow[] };
