export const SUMMARY_COLUMNS = `
  id, project_id AS projectId, research, kind, item_key AS itemKey,
  title, link, collected_at AS collectedAt
`

export const INSERT_MATERIAL = `
  INSERT INTO research_materials
    (id, project_id, research, kind, item_key, title, link, collected_at, data)
  VALUES (@id, @projectId, @research, @kind, @itemKey, @title, @link, @collectedAt, @data)
`

export const UPSERT_MATERIAL = `
  ${INSERT_MATERIAL}
  ON CONFLICT (project_id, research, kind, item_key) DO UPDATE SET
    title = excluded.title,
    link = excluded.link,
    collected_at = excluded.collected_at,
    data = excluded.data
`

export const FIND_BY_KEY = `
  SELECT ${SUMMARY_COLUMNS}, data
  FROM research_materials
  WHERE project_id = @projectId AND research = @research AND kind = @kind AND item_key = @itemKey
`
