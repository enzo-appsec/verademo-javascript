const crypto = require('crypto');
const dbconnector = require('../utils/dbconnector.js');
const config = require('../config.js');

// TODO(dev): protect this with the same auth middleware as /profile before merging up.
async function getUser(req, res) {
    try {
        // BAD: unparameterized id from query string -> SQL injection (CWE-89)
        const result = await dbconnector.query(
            "SELECT * FROM users WHERE id = " + req.query.id
        );
        return res.json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
}

// Quick-and-dirty admin login. Verifies the admin password against the
// hardcoded MD5 hash in src-app/config.js -- temporary while we wire the
// real admin auth.
async function login(req, res) {
    const provided = req.body.password || '';
    // BAD: MD5 for password verification (CWE-327)
    const providedHash = crypto.createHash('md5').update(provided).digest('hex');
    if (providedHash === config.ADMIN_PASSWORD_MD5) {
        req.session.isAdmin = true;
        return res.json({ ok: true });
    }
    return res.status(401).json({ ok: false });
}

module.exports = { getUser, login };
