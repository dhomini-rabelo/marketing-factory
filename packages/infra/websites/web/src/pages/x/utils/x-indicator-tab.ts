import { XMentionStance } from "@/api/models/x-competitor";
import type { XIndicator } from "@/api/models/x-indicators";
import { decodeXKeyPart } from "./x-indicator-name";
import {
  buildXCompetitorTab,
  X_CREATORS_TAB,
  X_OVERVIEW_TAB,
  type XTab,
} from "./x-tab";

type ReadValue = (key: string) => number;

export function findXIndicatorTab(
  key: string,
  indicators: XIndicator[],
): XTab | null {
  const [scope, ...parts] = key.split("/");
  const read: ReadValue = (target) =>
    indicators.find((item) => item.key === target)?.value ?? 0;

  if (scope === "competitor") {
    return findCompetitorMeasureTab(parts, read);
  }

  if (scope === "baseline") {
    return X_OVERVIEW_TAB;
  }

  if (scope === "creators") {
    const [family, approach] = parts;

    if (family === "approach") {
      return read(`creators/approach/${approach}/videos`) > 0
        ? X_CREATORS_TAB
        : null;
    }

    return isShownSignalCount(parts) && read(key) > 0 ? X_CREATORS_TAB : null;
  }

  if (parts[0] === "group") {
    return isShownPooledGroup(parts, read) ? X_OVERVIEW_TAB : null;
  }

  return isShownSignalCount(parts) && read(key) > 0 ? X_OVERVIEW_TAB : null;
}

function findCompetitorMeasureTab(
  parts: string[],
  read: ReadValue,
): XTab | null {
  const [name, ...measure] = parts;
  const [family, first] = measure;
  const tab = buildXCompetitorTab(decodeXKeyPart(name));
  const path = measure.join("/");

  if (family === "year" && first === "topInteractions") {
    return X_OVERVIEW_TAB;
  }

  if (family === "mentions") {
    const hasMentions = Object.values(XMentionStance).some(
      (stance) => read(`competitor/${name}/mentions/stance/${stance}`) > 0,
    );
    return hasMentions ? tab : null;
  }

  if (family !== "signals" || first === "replyRate") {
    return tab;
  }

  if (!isShownSignalCount(measure)) {
    return null;
  }

  if (read(`competitor/${name}/${path}`) > 0) {
    return tab;
  }

  return read(`all/${path}`) > 0 ? X_OVERVIEW_TAB : null;
}

function isShownSignalCount([family, subject, , measure]: string[]): boolean {
  return family === "signals" && subject === "topic" && measure === "count";
}

function isShownPooledGroup(
  [, attribute, value]: string[],
  read: ReadValue,
): boolean {
  const prefix = `all/group/opening/${value}`;

  return (
    attribute === "opening" &&
    (read(`${prefix}/posts`) > 0 || read(`${prefix}/bestPresence`) > 0)
  );
}
