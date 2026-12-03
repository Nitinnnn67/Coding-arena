import { Queue, Worker } from 'bullmq';
import { redisConnection } from '../../config/redis';
import { processSubmission } from './submissions.service';

interface SubmissionJobData {
  submissionId: string;
}

let submissionQueue: Queue<SubmissionJobData> | null = null;
let redisAvailable = false;

export async function initSubmissionQueue(): Promise<void> {
  try {
    await redisConnection.connect();
    await redisConnection.ping();
    redisAvailable = true;

    submissionQueue = new Queue<SubmissionJobData>('submissions', {
      connection: redisConnection,
    });

    const worker = new Worker<SubmissionJobData>(
      'submissions',
      async (job) => {
        await processSubmission(job.data.submissionId);
      },
      { connection: redisConnection, concurrency: 4 }
    );

    worker.on('failed', (job, err) => {
      console.error(`[Submission Worker] Job ${job?.id} failed:`, err.message);
    });

    console.log('[BullMQ] Submission queue and worker started.');
  } catch (err) {
    redisAvailable = false;
    console.warn(
      '[BullMQ] Redis unavailable, using in-process async submission fallback:',
      (err as Error).message
    );
  }
}

export async function enqueueSubmission(submissionId: string): Promise<void> {
  if (redisAvailable && submissionQueue) {
    await submissionQueue.add('evaluate', { submissionId });
    return;
  }

  setImmediate(() => {
    void processSubmission(submissionId).catch((err) => {
      console.error('[Fallback Worker] Submission evaluation error:', err);
    });
  });
}
