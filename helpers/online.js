const lastSeen = new Map();
const LIMIT = 5 * 60 * 1000;

exports.touch = (userId) => {
    lastSeen.set(userId, Date.now());
};

exports.leave = (userId) => {
    lastSeen.delete(userId);
};

exports.count = () => {
    const now = Date.now();
    for (const [id, time] of lastSeen) {
        if (now - time > LIMIT) lastSeen.delete(id);
    }
    return lastSeen.size;
};
