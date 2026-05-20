'use strict';

const https = require('https');
const url = require('url');

/**
 * Slack Appender for log4js
 * Sends log messages to a Slack channel via Webhook URL
 *
 * @param {Object} config - Appender configuration
 * @param {string} config.webhookUrl - Slack Webhook URL
 * @param {string} config.channel - Slack channel name (e.g. #logs)
 * @param {string} config.username - Bot username (default: log4js)
 */
function slackAppender(config) {
    return function (loggingEvent) {
        const level = loggingEvent.level.levelStr;
        const message = loggingEvent.data.join(' ');

        const emoji = {
            TRACE: ':mag:',
            DEBUG: ':bug:',
            INFO: ':information_source:',
            WARN: ':warning:',
            ERROR: ':x:',
            FATAL: ':skull:'
        };

        const payload = JSON.stringify({
            channel: config.channel || '#logs',
            username: config.username || 'log4js',
            text: `${emoji[level] || ''} *[${level}]* ${message}`,
            icon_emoji: ':memo:'
        });

        const webhookUrl = url.parse(config.webhookUrl);

        const options = {
            hostname: webhookUrl.hostname,
            path: webhookUrl.path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        };

        const req = https.request(options, (res) => {
            if (res.statusCode !== 200) {
                console.error(`Slack appender error: ${res.statusCode}`);
            }
        });

        req.on('error', (error) => {
            console.error('Slack appender request error:', error);
        });

        req.write(payload);
        req.end();
    };
}

function configure(config) {
    return slackAppender(config);
}

module.exports.configure = configure;