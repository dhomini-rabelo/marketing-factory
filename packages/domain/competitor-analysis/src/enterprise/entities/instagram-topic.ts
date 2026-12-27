export enum InstagramTypicalViewsReason {
  FEWER_THAN_FIVE_POSTS = 'fewer-than-5-posts',
  FEWER_THAN_FIVE_MEASURED_POSTS = 'fewer-than-5-measured-posts',
}

export enum InstagramTopic {
  AI_MEETING_NOTES = 'ai-meeting-notes',
  MINUTES_AND_SUMMARY = 'minutes-and-summary',
  TRANSCRIPTION = 'transcription',
  MEETING_TOOL_COMPARISON = 'meeting-tool-comparison',
  AI_RECORDERS = 'ai-recorders',
  RECORDING_PRIVACY = 'recording-privacy',
  UNPRODUCTIVE_MEETINGS = 'unproductive-meetings',
  CORPORATE_HUMOR = 'corporate-humor',
  REMOTE_WORK = 'remote-work',
  TIME_MANAGEMENT = 'time-management',
  MEETING_COMMUNICATION = 'meeting-communication',
  FOREIGN_LANGUAGE_MEETINGS = 'foreign-language-meetings',
  AI_TOOLS = 'ai-tools',
  CHATGPT_AT_WORK = 'chatgpt-at-work',
  AUTOMATION = 'automation',
  NOTION_AND_NOTES = 'notion-and-notes',
  MEET_ZOOM_TEAMS = 'meet-zoom-teams',
  SALES = 'sales',
  RECRUITING = 'recruiting',
  LEADERSHIP = 'leadership',
  PROJECT_MANAGEMENT = 'project-management',
  CUSTOMER_SUCCESS = 'customer-success',
  CONSULTANTS_FREELANCERS = 'consultants-freelancers',
  CLASSES_AND_STUDIES = 'classes-and-studies',
}

export const INSTAGRAM_CATEGORY_TOPICS: readonly InstagramTopic[] = [
  InstagramTopic.AI_MEETING_NOTES,
  InstagramTopic.MINUTES_AND_SUMMARY,
  InstagramTopic.TRANSCRIPTION,
  InstagramTopic.MEETING_TOOL_COMPARISON,
  InstagramTopic.AI_RECORDERS,
  InstagramTopic.RECORDING_PRIVACY,
]
