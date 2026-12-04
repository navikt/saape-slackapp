const logger = require('../logger');
const { buildDeprecationMessage, buildDeprecationModal } = require('../messages');

// The app is deprecated: new pentest requests are no longer accepted.
// Users are pointed to the new ordering page instead. Existing requests
// are still handled by the admin actions in ./actions.js.
module.exports = function registerCommands(app) {
  app.command('/bestill-pentest', async ({ command, ack }) => {
    logger.command('/bestill-pentest', command.user_id, command.channel_id);
    await ack({ response_type: 'ephemeral', ...buildDeprecationMessage() });
  });

  // Modals opened before the deprecation may still be submitted.
  // Replace the form with the notice instead of saving the request.
  app.view('pentest_request_modal', async ({ ack, body }) => {
    logger.modal('pentest_request_modal', body.user.id, 'rejected_deprecated');
    await ack({ response_action: 'update', view: buildDeprecationModal() });
  });

  // Link buttons still send an action payload that must be acknowledged.
  app.action('open_new_tests_url', async ({ ack }) => {
    await ack();
  });
};
