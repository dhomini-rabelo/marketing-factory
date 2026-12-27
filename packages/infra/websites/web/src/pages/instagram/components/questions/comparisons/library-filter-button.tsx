import { usePostSelection } from "@/pages/instagram/contexts/post-selection-context";
import { useCollectionLibrary } from "@/pages/instagram/hooks/use-collection-library";
import { describeLibraryButton } from "@/pages/instagram/utils/comparison-labels";
import { INITIAL_SELECTION } from "@/pages/instagram/utils/post-filters";
import { LIBRARY_SECTION } from "@/pages/instagram/utils/research-sections";
import { scrollToSection } from "@/pages/instagram/utils/scroll-to-section";

type LibraryFilterButtonProps = {
  codes: string[];
  about: string;
};

export function LibraryFilterButton({
  codes,
  about,
}: LibraryFilterButtonProps) {
  const { data } = useCollectionLibrary().state;
  const { setSelection } = usePostSelection();
  const wantedCodes = new Set(codes);
  const postCodes = (data?.posts ?? [])
    .map(({ code }) => code)
    .filter((code) => wantedCodes.has(code));

  if (postCodes.length === 0) return null;

  function handleClick() {
    setSelection({ ...INITIAL_SELECTION, postCodes });
    scrollToSection(LIBRARY_SECTION.id);
  }

  return (
    <button
      type="button"
      className="justify-self-start text-left text-[12.5px] font-bold text-brand"
      onClick={handleClick}
    >
      {describeLibraryButton({
        about,
        inLibrary: postCodes.length,
        total: wantedCodes.size,
      })}
    </button>
  );
}
