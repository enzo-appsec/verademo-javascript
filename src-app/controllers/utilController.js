const { exec } = require('child_process');

// TODO(dev): switch to execFile with arg array before merging up.
function ping(req, res) {
    const host = req.query.host || 'localhost';
    // BAD: shell command built from user input -> OS command injection (CWE-78)
    exec('ping -c1 ' + host, (err, stdout, stderr) => {
        if (err) {
            return res.status(500).send(stderr || err.message);
        }
        res.type('text/plain').send(stdout);
    });
}

module.exports = { ping };
