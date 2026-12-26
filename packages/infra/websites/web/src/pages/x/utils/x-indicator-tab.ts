import { XMentionGroup } from "@/api/models/x";
import { XPersonPostAbout } from "@/api/models/x-competitor";
import type { XIndicator } from "@/api/models/x-indicators";
import { decodeXKeyPart } from "./x-indicator-name";
import {
  buildXCompanyDestination,
  buildXMentionsDestination,
  buildXPeopleDestination,
  X_CREATORS_DESTINATION,
  X_POSTS_DESTINATION,
  type XDestination,
} from "./x-destination";

type ReadValue = (key: string) => number;

const KEY_NUMBERS = [
  "followers",
  "postsPerWeek",
  "medianInteractions",
  "medianViews",
  "medianBookmarks",
];
const PERSON_METRICS = ["postsPerWeek", "medianViews", "medianInteractions"];
const PANORAMA_MEASURES = ["group", "interest"];

export function findXIndicatorDestination(
  key: string,
  indicators: XIndicator[],
): XDestination | null {
  const [scope, ...parts] = key.split("/");
  const read: ReadValue = (target) =>
    indicators.find((item) => item.key === target)?.value ?? 0;

  if (scope === "competitor") {
    return findCompetitorMeasureDestination(parts, indicators, read);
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
  indicators: XIndicator[],
  read: ReadValue,
): XDestination | null {
  const [name, family, ...rest] = parts;
  const companyName = decodeXKeyPart(name);
  const prefix = `competitor/${name}`;

  if (family === "group" || (family === "year" && rest[0] !== "topInteractions")) {
    return buildXCompanyDestination(companyName, "published");
  }

  if (family === "people") {
    return isShownPersonMeasure(prefix, rest, indicators, read)
      ? buildXPeopleDestination(companyName)
      : null;
  }

  if (family === "mentions") {
    return isShownMentionMeasure(prefix, rest, indicators, read)
      ? buildXMentionsDestination(companyName)
      : null;
  }

  if (family === "signals") {
    return rest[0] === "replyRate" ? X_POSTS_DESTINATION : null;
  }

  return KEY_NUMBERS.includes(family) && rest.length === 0
    ? buildXCompanyDestination(companyName)
    : null;
}

function isShownPersonMeasure(
  prefix: string,
  [handle, measure, value]: string[],
  indicators: XIndicator[],
  read: ReadValue,
): boolean {
  const personPrefix = `${prefix}/people/${handle}`;

  if (measure === "about") {
    return Object.values(XPersonPostAbout).some(
      (about) => read(`${personPrefix}/about/${about}`) > 0,
    );
  }

  if (measure === "versusBrand") {
    return hasValue(indicators, `${personPrefix}/versusBrand/${value}`);
  }

  return (
    PERSON_METRICS.includes(measure) &&
    indicators.some(
      (item) =>
        item.value !== null &&
        (item.key === `${prefix}/${measure}` ||
          (item.key.startsWith(`${prefix}/people/`) &&
            item.key.endsWith(`/${measure}`))),
    )
  );
}

function isShownMentionMeasure(
  prefix: string,
  [measure, value]: string[],
  indicators: XIndicator[],
  read: ReadValue,
): boolean {
  if (!hasValue(indicators, `${prefix}/mentions/${measure}/${value}`)) {
    return false;
  }

  if (measure === "replyRate") {
    return value === "complaints";
  }

  return (
    PANORAMA_MEASURES.includes(measure) &&
    Object.values(XMentionGroup).some(
      (group) => read(`${prefix}/mentions/group/${group}`) > 0,
    )
  );
}

function hasValue(indicators: XIndicator[], key: string): boolean {
  return indicators.some((item) => item.key === key && item.value !== null);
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
  [, attribute, value, measure]: string[],
  read: ReadValue,
): boolean {
  const prefix = `all/group/opening/${value}`;

  return (
    attribute === "opening" &&
    measure !== "medianInteractions" &&
    (read(`${prefix}/posts`) > 0 || read(`${prefix}/bestPresence`) > 0)
  );
}
