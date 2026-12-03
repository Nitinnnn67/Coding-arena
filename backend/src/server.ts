import http from 'http';
import { app } from './app';
import { env } from './config/env';
import { initSocket } from './config/socket';
import { initSubmissionQueue } from './modules/submissions/submissions.queue';

const server = http.createServer(app);
initSocket(server);

void initSubmissionQueue();

server.listen(env.port, () => {
  console.log(`[CodeArena Backend] Running on http://localhost:${env.port}`);
});
