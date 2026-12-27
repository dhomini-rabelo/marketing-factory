type LibraryButtonInput = {
  about: string;
  inLibrary: number;
  total: number;
};

export function describeLibraryButton({
  about,
  inLibrary,
  total,
}: LibraryButtonInput): string {
  if (inLibrary < total)
    return `${about}: ver ${inLibrary} de ${total} no acervo`;
  return `${about}: ${total === 1 ? "ver o post" : `ver os ${total} posts`} no acervo`;
}
