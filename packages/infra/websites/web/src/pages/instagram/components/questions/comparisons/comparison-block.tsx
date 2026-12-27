import type { ReactNode } from "react";
import type { InstagramComparisons } from "@/api/models/instagram";
import { useCollectionComparisons } from "@/pages/instagram/hooks/use-collection-comparisons";
import { formatDate } from "@/pages/instagram/utils/format";

type ComparisonBlockProps = {
  questionId: string;
  children: (comparisons: InstagramComparisons) => ReactNode;
};

export function ComparisonBlock({
  questionId,
  children,
}: ComparisonBlockProps) {
  const { state, actions } = useCollectionComparisons();
  const { data, isLoading, isError } = state;

  if (!data && !isLoading && !isError) return null;

  return (
    <section
      aria-label={`Conta do app da pergunta ${questionId}`}
      className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 pt-1"
    >
      <p className="text-[11px] font-bold uppercase text-ink-3">
        Conta do app
        {data?.readAt && ` · leitura de ${formatDate(data.readAt)}`}
      </p>
      {isLoading && (
        <p role="status" className="text-[12.5px] text-ink-2">
          Carregando a conta do app...
        </p>
      )}
      {isError && !data && (
        <div role="alert">
          <p className="font-semibold text-attention">
            Não foi possível carregar a conta do app.
          </p>
          <button
            type="button"
            className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
            onClick={() => actions.refetch()}
          >
            Tentar de novo a conta
          </button>
        </div>
      )}
      {data && children(data)}
    </section>
  );
}
