import type { XCompetitor } from "@/api/models/x";
import { XStage, XStageStatus } from "@/api/models/x";
import { XPartState } from "@/pages/x/components/common/x-part-state";
import { findXSearchFailure } from "@/pages/x/utils/x-chapter-gaps";
import { X_STAGE_LABELS } from "@/pages/x/utils/x-labels";
import { getXMissingFieldLabel } from "@/pages/x/utils/x-limits";
import { hasXPeople, isXPeopleSearchPending } from "@/pages/x/utils/x-people";

type XCollectionGapProps = {
  field: string;
  competitor?: XCompetitor;
};

type XGapPart = {
  stages: XStage[];
  hasData: (competitor: XCompetitor) => boolean;
};

const PEOPLE_PENDING_TEXT =
  "A procura por pessoas ainda não começou. Vai mostrar quem fala pela empresa.";

const EXTRA_FIELD_LABELS: Partial<Record<string, string>> = {
  events: "Momentos",
  brandReplySearch: "Respostas da marca",
};

const PEOPLE_PART: XGapPart = { stages: [XStage.PEOPLE], hasData: hasXPeople };

const MENTIONS_PART: XGapPart = {
  stages: [XStage.MENTIONS, XStage.REPUTATION],
  hasData: (competitor) => competitor.mentions.length > 0,
};

const POSTS_PART: XGapPart = {
  stages: [XStage.RECENT, XStage.BEST],
  hasData: (competitor) => competitor.posts.length > 0,
};

const FIELD_PARTS: Partial<Record<string, XGapPart>> = {
  representatives: PEOPLE_PART,
  representativeSearch: PEOPLE_PART,
  mentions: MENTIONS_PART,
  mentionSearches: MENTIONS_PART,
  brandReplySearch: MENTIONS_PART,
  events: MENTIONS_PART,
  signals: {
    ...MENTIONS_PART,
    hasData: (competitor) => competitor.signals.length > 0,
  },
  replies: { ...POSTS_PART, stages: [XStage.CONVERSATIONS] },
  video: { ...POSTS_PART, stages: [XStage.INSIDE] },
  videos: { ...POSTS_PART, stages: [XStage.INSIDE] },
};

function findLabel(field: string): string | null {
  const label = getXMissingFieldLabel(field);
  return label === field ? (EXTRA_FIELD_LABELS[field] ?? null) : label;
}

function mergeStages(statuses: XStageStatus[]): XStageStatus {
  const [first] = statuses;
  return statuses.every((status) => status === first)
    ? first
    : XStageStatus.INTERRUPTED;
}

function findSearchFailure(root: string, competitor: XCompetitor) {
  if (root === "brandReplySearch") {
    return findXSearchFailure([competitor.brandReplySearch]);
  }

  return root === "mentions" || root === "mentionSearches"
    ? findXSearchFailure(competitor.mentionSearches)
    : null;
}

function describeStatus(status: XStageStatus): string {
  if (status === XStageStatus.NOT_STARTED) {
    return "ainda não lido";
  }

  return status === XStageStatus.INTERRUPTED
    ? "leitura interrompida"
    : "ficou incompleto nesta leitura";
}

export function XCollectionGap({ field, competitor }: XCollectionGapProps) {
  const [root, detail] = field.split(/[.[]/);
  const stage = Object.values(XStage).find(
    (item) => root === "stages" && item === detail,
  );
  const label = stage
    ? X_STAGE_LABELS[stage]
    : (findLabel(field) ?? findLabel(root) ?? "Parte da coleta");
  const part = stage ? undefined : (FIELD_PARTS[root] ?? POSTS_PART);

  if (!competitor) {
    return <>{label}: ficou incompleto nesta leitura</>;
  }

  if (
    (part === PEOPLE_PART || stage === XStage.PEOPLE) &&
    isXPeopleSearchPending(competitor)
  ) {
    return (
      <>
        {label}: {PEOPLE_PENDING_TEXT}
      </>
    );
  }

  if (!part) {
    return (
      <>
        {label}: {describeStatus(competitor.stages[stage!])}
      </>
    );
  }

  const status = mergeStages(
    part.stages.map((item) => competitor.stages[item]),
  );
  const searchFailure = findSearchFailure(root, competitor);
  const hasData = part.hasData(competitor);

  if (hasData && !searchFailure) {
    return (
      <>
        {label}: {describeStatus(status)}
      </>
    );
  }

  return (
    <>
      {label}:{" "}
      <XPartState
        what={label.toLowerCase()}
        stage={status}
        hasData={false}
        searchFailure={searchFailure}
      >
        {null}
      </XPartState>
    </>
  );
}
