import type { Database } from 'better-sqlite3'

export function createSchema(database: Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      platform TEXT NOT NULL,
      phase TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (project_id, slug)
    );
    CREATE TABLE IF NOT EXISTS calendar_posts (
      project_id TEXT NOT NULL REFERENCES projects(id),
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (project_id, date, title)
    );
    CREATE TABLE IF NOT EXISTS post_images (
      project_id TEXT NOT NULL REFERENCES projects(id),
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      slot INTEGER NOT NULL,
      mime TEXT NOT NULL,
      data BLOB NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (project_id, date, title, slot)
    );
    CREATE TABLE IF NOT EXISTS channel_analyses (
      id TEXT NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id),
      channel TEXT NOT NULL,
      score REAL NOT NULL,
      rationale TEXT NOT NULL,
      best_content_type TEXT NOT NULL,
      best_content_evidence TEXT NOT NULL,
      best_content_basis TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      PRIMARY KEY (project_id, channel)
    );
    CREATE TABLE IF NOT EXISTS channel_findings (
      project_id TEXT NOT NULL,
      channel TEXT NOT NULL,
      position INTEGER NOT NULL,
      competitor TEXT NOT NULL,
      aspect TEXT NOT NULL,
      kind TEXT NOT NULL,
      statement TEXT NOT NULL,
      url TEXT,
      excerpt TEXT,
      tool TEXT,
      PRIMARY KEY (project_id, channel, position),
      FOREIGN KEY (project_id, channel)
        REFERENCES channel_analyses(project_id, channel) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS competitors (
      id TEXT NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id),
      normalized_name TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      market_focus TEXT NOT NULL,
      services TEXT NOT NULL,
      features TEXT NOT NULL,
      audience TEXT NOT NULL,
      rationale TEXT NOT NULL,
      url TEXT,
      incorrect INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL,
      qualified_at TEXT NOT NULL,
      PRIMARY KEY (project_id, normalized_name)
    );
    CREATE TABLE IF NOT EXISTS seo_rounds (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      tool TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      note TEXT NOT NULL,
      market TEXT NOT NULL,
      expected_competitors TEXT NOT NULL,
      searches TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS seo_round_competitors (
      id TEXT NOT NULL,
      round_id TEXT NOT NULL REFERENCES seo_rounds(id),
      normalized_name TEXT NOT NULL,
      name TEXT NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (round_id, normalized_name)
    );
    CREATE TABLE IF NOT EXISTS seo_round_documents (
      id TEXT NOT NULL,
      round_id TEXT NOT NULL REFERENCES seo_rounds(id),
      file_name TEXT NOT NULL,
      position INTEGER NOT NULL,
      title TEXT NOT NULL,
      about TEXT NOT NULL,
      body TEXT NOT NULL,
      PRIMARY KEY (round_id, file_name)
    );
    CREATE TABLE IF NOT EXISTS linkedin_competitors (
      id TEXT NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id),
      normalized_name TEXT NOT NULL,
      name TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      status TEXT NOT NULL,
      followers INTEGER,
      post_count INTEGER NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (project_id, normalized_name)
    );
    CREATE TABLE IF NOT EXISTS linkedin_analyses (
      id TEXT NOT NULL,
      project_id TEXT PRIMARY KEY REFERENCES projects(id),
      analyzed_at TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tiktok_rounds (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      collected_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS search_snapshots (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      property TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      clicks INTEGER NOT NULL,
      impressions INTEGER NOT NULL,
      ctr REAL NOT NULL,
      position REAL NOT NULL,
      indexed_pages INTEGER,
      not_indexed_pages INTEGER,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS search_snapshot_queries (
      snapshot_id TEXT NOT NULL REFERENCES search_snapshots(id),
      row_number INTEGER NOT NULL,
      query TEXT NOT NULL,
      clicks INTEGER NOT NULL,
      impressions INTEGER NOT NULL,
      ctr REAL NOT NULL,
      position REAL NOT NULL,
      PRIMARY KEY (snapshot_id, row_number)
    );
    CREATE TABLE IF NOT EXISTS search_snapshot_pages (
      snapshot_id TEXT NOT NULL REFERENCES search_snapshots(id),
      row_number INTEGER NOT NULL,
      page TEXT NOT NULL,
      clicks INTEGER NOT NULL,
      impressions INTEGER NOT NULL,
      ctr REAL NOT NULL,
      position REAL NOT NULL,
      PRIMARY KEY (snapshot_id, row_number)
    );
    CREATE TABLE IF NOT EXISTS search_snapshot_reasons (
      snapshot_id TEXT NOT NULL REFERENCES search_snapshots(id),
      row_number INTEGER NOT NULL,
      reason TEXT NOT NULL,
      pages INTEGER NOT NULL,
      PRIMARY KEY (snapshot_id, row_number)
    );
    CREATE TABLE IF NOT EXISTS x_rounds (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      tool TEXT NOT NULL,
      started_at TEXT NOT NULL,
      note TEXT,
      expected_competitors TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS x_round_competitors (
      id TEXT NOT NULL,
      round_id TEXT NOT NULL REFERENCES x_rounds(id),
      normalized_name TEXT NOT NULL,
      name TEXT NOT NULL,
      data TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      PRIMARY KEY (round_id, normalized_name)
    );
    CREATE TABLE IF NOT EXISTS x_round_documents (
      id TEXT NOT NULL,
      round_id TEXT NOT NULL REFERENCES x_rounds(id),
      kind TEXT NOT NULL,
      data TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      PRIMARY KEY (round_id, kind)
    );
    CREATE TABLE IF NOT EXISTS competitor_approvals (
      project_id TEXT PRIMARY KEY REFERENCES projects(id),
      approval TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS youtube_researches (
      project_id TEXT PRIMARY KEY REFERENCES projects(id),
      id TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS youtube_collections (
      project_id TEXT PRIMARY KEY REFERENCES projects(id),
      id TEXT NOT NULL,
      collected_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS market_research_chapters (
      id TEXT NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(id),
      chapter_id TEXT NOT NULL,
      researched_at TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      home_market TEXT NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (project_id, chapter_id)
    );
    CREATE TABLE IF NOT EXISTS instagram_collections (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      started_at TEXT NOT NULL,
      step_one_started_at TEXT,
      opened_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS instagram_sessions (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      step INTEGER NOT NULL,
      number INTEGER NOT NULL,
      read_at TEXT NOT NULL,
      latest_read_at TEXT NOT NULL,
      notice TEXT,
      missing TEXT NOT NULL,
      not_measured TEXT NOT NULL,
      record_count INTEGER NOT NULL,
      PRIMARY KEY (collection_id, step, number)
    );
    CREATE TABLE IF NOT EXISTS instagram_session_pages (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      step INTEGER NOT NULL,
      session_number INTEGER NOT NULL,
      page_number INTEGER NOT NULL,
      url TEXT NOT NULL,
      place TEXT NOT NULL,
      PRIMARY KEY (collection_id, step, session_number, page_number)
    );
    CREATE TABLE IF NOT EXISTS instagram_profiles (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      handle TEXT NOT NULL,
      competitor_id TEXT,
      confirmation_evidence TEXT,
      language TEXT,
      followers INTEGER,
      followers_read_at TEXT,
      followers_source TEXT,
      not_measured TEXT NOT NULL,
      PRIMARY KEY (collection_id, handle)
    );
    CREATE TABLE IF NOT EXISTS instagram_hashtags (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      tag TEXT NOT NULL,
      topic TEXT NOT NULL,
      language TEXT,
      status TEXT NOT NULL,
      reason TEXT,
      PRIMARY KEY (collection_id, tag)
    );
    CREATE TABLE IF NOT EXISTS instagram_links (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      origin TEXT NOT NULL,
      source TEXT NOT NULL,
      code TEXT NOT NULL,
      position INTEGER NOT NULL,
      format TEXT NOT NULL,
      video_tab_views INTEGER,
      video_tab_views_reason TEXT,
      read_at TEXT NOT NULL,
      opened_video TEXT,
      PRIMARY KEY (collection_id, origin, source, code)
    );
    CREATE TABLE IF NOT EXISTS instagram_posts (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      code TEXT NOT NULL,
      link TEXT NOT NULL,
      account TEXT,
      published_at TEXT NOT NULL,
      published_at_source TEXT NOT NULL,
      format TEXT NOT NULL,
      language TEXT,
      read_at TEXT NOT NULL,
      unavailable_since TEXT,
      data TEXT NOT NULL,
      not_measured TEXT NOT NULL,
      PRIMARY KEY (collection_id, code)
    );
    CREATE TABLE IF NOT EXISTS instagram_post_topics (
      collection_id TEXT NOT NULL,
      code TEXT NOT NULL,
      topic TEXT NOT NULL,
      confirmed INTEGER NOT NULL,
      reason TEXT NOT NULL,
      origin TEXT NOT NULL,
      source TEXT NOT NULL,
      PRIMARY KEY (collection_id, code, topic),
      FOREIGN KEY (collection_id, code) REFERENCES instagram_posts(collection_id, code)
    );
    CREATE TABLE IF NOT EXISTS instagram_creators (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      handle TEXT NOT NULL,
      language TEXT NOT NULL,
      data TEXT NOT NULL,
      not_measured TEXT NOT NULL,
      PRIMARY KEY (collection_id, handle)
    );
    CREATE TABLE IF NOT EXISTS instagram_external_pages (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      url TEXT NOT NULL,
      read_at TEXT NOT NULL,
      data TEXT NOT NULL,
      not_measured TEXT NOT NULL,
      PRIMARY KEY (collection_id, url)
    );
    CREATE TABLE IF NOT EXISTS instagram_comment_readings (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      code TEXT NOT NULL,
      read_at TEXT NOT NULL,
      data TEXT NOT NULL,
      not_measured TEXT NOT NULL,
      PRIMARY KEY (collection_id, code)
    );
    CREATE TABLE IF NOT EXISTS instagram_answers (
      collection_id TEXT NOT NULL REFERENCES instagram_collections(id),
      question_id TEXT NOT NULL,
      state TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (collection_id, question_id)
    );
    CREATE TABLE IF NOT EXISTS instagram_summaries (
      collection_id TEXT PRIMARY KEY REFERENCES instagram_collections(id),
      updated_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS research_materials (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      research TEXT NOT NULL,
      kind TEXT NOT NULL,
      item_key TEXT NOT NULL,
      title TEXT,
      link TEXT,
      collected_at TEXT,
      data TEXT NOT NULL,
      UNIQUE (project_id, research, kind, item_key)
    );
  `)
}
