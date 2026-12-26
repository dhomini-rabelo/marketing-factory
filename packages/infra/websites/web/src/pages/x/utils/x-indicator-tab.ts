import { XMentionStance } from "@/api/models/x-competitor";
import type { XIndicator } from "@/api/models/x-indicators";
import { decodeXKeyPart } from "./x-indicator-name";
import {
  buildXCompanyDestination,
  X_CREATORS_DESTINATION,
  X_POSTS_DESTINATION,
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

  if (scope === "creators") {
    return findCreatorsMeasureDestination(parts, read);
  }

  return scope === "all" && isShownPooledGroup(parts, read)
    ? X_POSTS_DESTINATION
    : null;
}

function findCompetitorMeasureDestination(
  parts: string[],
  read: ReadValue,
): XDestination | null {
  const [name, family, first] = parts;
  const companyName = decodeXKeyPart(name);

  if (family === "year" || family === "group") {
    return buildXCompanyDestination(companyName, "published");
  }

  if (family === "people") {
    return buildXCompanyDestination(companyName, "people");
  }

  if (family === "mentions") {
    const hasMentions = Object.values(XMentionStance).some(
      (stance) => read(`competitor/${name}/mentions/stance/${stance}`) > 0,
    );
    return hasMentions
      ? buildXCompanyDestination(companyName, "mentions")
      : null;
  }

  if (family === "signals") {
    return first === "replyRate" ? X_POSTS_DESTINATION : null;
  }

  return buildXCompanyDestination(companyName);
}

function findCreatorsMeasureDestination(
  parts: string[],
  read: ReadValue,
): XDestination | null {
  const [family, approach] = parts;

  if (family === "signals") {
    return isShownTopicCount(parts) && read(`creators/${parts.join("/")}`) > 0
      ? X_CREATORS_DESTINATION
      : null;
  }

  if (family === "approach") {
    return read(`creators/approach/${approach}/videos`) > 0
      ? X_CREATORS_DESTINATION
      : null;
  }

  return X_CREATORS_DESTINATION;
}

function isShownTopicCount(parts: string[]): boolean {
  return parts[1] === "topic" && parts.at(-1) === "count";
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
