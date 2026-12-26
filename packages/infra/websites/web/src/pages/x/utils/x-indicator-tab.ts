import { XMentionStance } from "@/api/models/x-competitor";
import type { XIndicator } from "@/api/models/x-indicators";
import { decodeXKeyPart } from "./x-indicator-name";
import {
  buildXCompanyDestination,
  X_CREATORS_DESTINATION,
  X_OVERVIEW_DESTINATION,
  type XDestination,
} from "./x-destination";

type ReadValue = (key: string) => number;

export function findXIndicatorDestination(
  key: string,
  indicators: XIndicator[],
): XDestination | null {
  const [scope, ...parts] = key.split("/");
  const read: ReadValue = (target) =>
    indicators.find((item) => item.key === target)?.value ?? 0;

  if (scope === "competitor") {
    return findCompetitorMeasureDestination(parts, read);
  }

  if (scope === "baseline") {
    return X_OVERVIEW_DESTINATION;
  }

  if (scope === "creators") {
    const [family, approach] = parts;

    if (family === "approach") {
      return read(`creators/approach/${approach}/videos`) > 0
        ? X_CREATORS_DESTINATION
        : null;
    }

    return isShownSignalCount(parts) && read(key) > 0 ? X_CREATORS_DESTINATION : null;
  }

  if (parts[0] === "group") {
    return isShownPooledGroup(parts, read) ? X_OVERVIEW_DESTINATION : null;
  }

  return isShownSignalCount(parts) && read(key) > 0 ? X_OVERVIEW_DESTINATION : null;
}

function findCompetitorMeasureDestination(
  parts: string[],
  read: ReadValue,
): XDestination | null {
  const [name, ...measure] = parts;
  const [family, first] = measure;
  const company = buildXCompanyDestination(decodeXKeyPart(name));
  const path = measure.join("/");

  if (family === "year" && first === "topInteractions") {
    return X_OVERVIEW_DESTINATION;
  }

  if (family === "mentions") {
    const hasMentions = Object.values(XMentionStance).some(
      (stance) => read(`competitor/${name}/mentions/stance/${stance}`) > 0,
    );
    return hasMentions ? company : null;
  }

  if (family !== "signals" || first === "replyRate") {
    return company;
  }

  if (!isShownSignalCount(measure)) {
    return null;
  }

  if (read(`competitor/${name}/${path}`) > 0) {
    return company;
  }

  return read(`all/${path}`) > 0 ? X_OVERVIEW_DESTINATION : null;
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
