const logger = require('./logger');

const REQUIRED_ENV_VARS = [
	'SLACK_BOT_TOKEN',
	'SIGNING_SECRET',
	'SOCKET_MODE_TOKEN',
	'ADMIN_CHANNEL_ID',
	'NEW_TESTS_URL'
];

const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

if (missing.length > 0) {
	logger.error('Missing required environment variables', missing);
	throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const isHttpUrl = (value) => {
	try {
		return ['http:', 'https:'].includes(new URL(value).protocol);
	} catch {
		return false;
	}
};

// Slack rejects blocks with an invalid button URL, so fail at startup instead.
if (!isHttpUrl(process.env.NEW_TESTS_URL)) {
	throw new Error('NEW_TESTS_URL must be a valid http(s) URL');
}

const parseCsv = (value) =>
	value
		? value
				.split(',')
				.map((entry) => entry.trim())
				.filter(Boolean)
		: [];

const parsePort = (value, fallback = 3000) => {
	const parsed = Number.parseInt(value, 10);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const config = {
	port: parsePort(process.env.PORT),
	adminChannelId: process.env.ADMIN_CHANNEL_ID,
	adminUserIds: parseCsv(process.env.ADMIN_USER_IDS),
	orderListId: process.env.ORDER_LIST_ID || null,
	newTestsUrl: process.env.NEW_TESTS_URL,
	slackApp: {
		token: process.env.SLACK_BOT_TOKEN,
		signingSecret: process.env.SIGNING_SECRET,
		appToken: process.env.SOCKET_MODE_TOKEN,
		socketMode: true
	}
};

module.exports = config;
