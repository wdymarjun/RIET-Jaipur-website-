/**
 * Immutable administrative & workflow audit trail writer.
 */
export function recordAudit(db, { actorEmail, actorRole, action, entityType, entityId, details = {} }) {
  db.prepare(`
    INSERT INTO audit_logs (actor_email, actor_role, action, entity_type, entity_id, details_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    actorEmail || 'system@rietjaipur.ac.in',
    actorRole || 'system',
    action,
    entityType,
    String(entityId),
    JSON.stringify(details)
  );
}
