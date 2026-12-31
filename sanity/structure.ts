import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) => S.list().title("Home Cho content").items(S.documentTypeListItems());
