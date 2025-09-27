const db = require('../config/db');

/**
 * === INNER JOIN ===
 * List each user together with the role name they are assigned.
 */
exports.usersWithRoles = (req, res) => {
  const sql = `
    SELECT
    u.id,
    u.email,
    r.role_name
FROM users AS u
INNER JOIN user_roles AS ur
    ON ur.user_id = u.id
INNER JOIN roles AS r
    ON r.id = ur.role_id
ORDER BY
    u.id,
    r.role_name;
  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === LEFT JOIN ===
 * All users and their profile if it exists.
 */
exports.usersWithProfiles = (req, res) => {
  const sql = `
    SELECT
        u.id,
        u.email,
        p.phone,
        p.city,
        p.country
    FROM users AS u
    LEFT JOIN profiles AS p
        ON p.user_id = u.id
    ORDER BY
        u.id;

  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === RIGHT JOIN ===
 * Show every role, even those with no user assigned.
 */
exports.rolesRightJoin = (req, res) => {
  const sql = `
    SELECT
        r.role_name,
        u.id AS user_id,
        u.email
    FROM users AS u
    RIGHT JOIN user_roles AS ur
        ON ur.user_id = u.id
    RIGHT JOIN roles AS r
        ON r.id = ur.role_id
    ORDER BY
        r.role_name,
        user_id;

  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === FULL OUTER JOIN (emulated with UNION) ===
 * All users with their profile if present,
 * plus profiles that are not linked to any user.
 */
exports.profilesFullOuter = (req, res) => {
  const sql = `
    SELECT 
        u.id   AS user_id,
        u.email,
        p.id   AS profile_id
    FROM users AS u
    LEFT JOIN profiles AS p
        ON p.user_id = u.id
    UNION
    SELECT 
        u.id   AS user_id,
        u.email,
        p.id   AS profile_id
    FROM users AS u
    RIGHT JOIN profiles AS p
        ON p.user_id = u.id
    ORDER BY user_id;

  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === CROSS JOIN ===
 * Every possible combination of users and roles.
 */
exports.userRoleCombos = (req, res) => {
  const sql = `
        SELECT
        u.id AS user_id,
        u.email,
        r.role_name
    FROM users AS u
    CROSS JOIN roles AS r
    ORDER BY
        u.id,
        r.role_name;

    `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === SELF JOIN (referrals) ===
 * Show each user and the user who referred them.
 */
exports.referrals = (req, res) => {
  const sql = `
    SELECT
        ref.referrer_user_id,
        u1.email AS referrer_email,
        ref.referred_user_id,
        u2.email AS referred_email,
        ref.referred_at
    FROM referrals AS ref
    INNER JOIN users AS u1
        ON u1.id = ref.referrer_user_id
    INNER JOIN users AS u2
        ON u2.id = ref.referred_user_id
    ORDER BY ref.referred_at DESC;

  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};

/**
 * === Latest login per user ===
 * For each user, fetch their most recent login record.
 */
exports.latestLogin = (req, res) => {
  const sql = `
        SELECT u.id, u.email, la.ip_address, la.occurred_at
    FROM users u
    LEFT JOIN (
        SELECT l.user_id, l.ip_address, l.occurred_at
        FROM login_audit l
        WHERE l.occurred_at = (
            SELECT MAX(l2.occurred_at)
            FROM login_audit l2
            WHERE l2.user_id = l.user_id
        )
    ) la ON la.user_id = u.id
    ORDER BY u.id;
  `;
  db.query(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
};