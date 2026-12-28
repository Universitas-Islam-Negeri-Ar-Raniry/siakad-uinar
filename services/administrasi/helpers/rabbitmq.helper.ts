import amqplib from "amqplib";

const RABBITMQ_URL = process.env.RABBITMQ_URL ?? "amqp://guest:guest@localhost:5672";
const RECONNECT_DELAY_MS = 2000;
const CONNECT_RETRY_BASE_MS = 1000;
const CONNECT_RETRY_MAX_MS = 30000;

export interface RabbitMQChannel extends amqplib.Channel {
   readonly closed: boolean;
}

let connection: amqplib.ChannelModel | null = null;
let channel: RabbitMQChannel | null = null;
let connecting: Promise<RabbitMQChannel> | null = null;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const resetState = (): void => {
   connection = null;
   channel = null;
   connecting = null;
};

export const getRabbitMQChannel = async (): Promise<RabbitMQChannel> => {
   if (channel && !channel.closed) return channel;

   resetState();

   if (!connecting) {
      connecting = (async (): Promise<RabbitMQChannel> => {
         let attempt = 0;

         // eslint-disable-next-line no-constant-condition
         while (true) {
            try {
               const conn = await amqplib.connect(RABBITMQ_URL);
               conn.setMaxListeners(0);

               const ch = (await conn.createChannel()) as RabbitMQChannel;
               ch.setMaxListeners(0);

               conn.on("error", (err: Error) => {
                  console.error("[RabbitMQ] Connection error:", err.message);
                  resetState();
               });
               conn.on("close", () => {
                  console.warn("[RabbitMQ] Connection closed");
                  resetState();
               });
               ch.on("error", (err: Error) => {
                  console.error("[RabbitMQ] Channel error:", err.message);
                  resetState();
               });
               ch.on("close", () => {
                  console.warn("[RabbitMQ] Channel closed");
                  resetState();
               });

               connection = conn;
               channel = ch;

               return ch;
            } catch (err) {
               attempt++;
               const delay = Math.min(CONNECT_RETRY_BASE_MS * 2 ** (attempt - 1), CONNECT_RETRY_MAX_MS);
               console.error(`[RabbitMQ] Connect gagal (attempt ${attempt}), retry dalam ${delay}ms:`, err);
               await sleep(delay);
            }
         }
      })();
   }

   try {
      return await connecting;
   } finally {
      connecting = null;
   }
};

export interface QueueConsumerOptions {
   queue: string;
   dlq?: string;
   deleteQueueOnStart?: boolean;
   onMessage: (msg: amqplib.ConsumeMessage, channel: RabbitMQChannel) => Promise<void>;
}

export const startQueueConsumer = async ({ queue, dlq, deleteQueueOnStart = false, onMessage }: QueueConsumerOptions): Promise<void> => {
   let started = false;
   let reconnectTimer: NodeJS.Timeout | null = null;

   const scheduleReconnect = (reason: string): void => {
      if (reconnectTimer) return;
      console.warn(`[Worker] ${reason}, reconnect dalam ${RECONNECT_DELAY_MS}ms...`);
      reconnectTimer = setTimeout(() => {
         reconnectTimer = null;
         void setup();
      }, RECONNECT_DELAY_MS);
   };

   const setup = async (): Promise<void> => {
      try {
         const ch = await getRabbitMQChannel();

         if (dlq) {
            await ch.assertQueue(dlq, { durable: true });
         }
         if (deleteQueueOnStart && !started) {
            await ch.deleteQueue(queue);
         }
         await ch.assertQueue(queue, {
            durable: true,
            arguments: dlq ? { "x-dead-letter-exchange": "", "x-dead-letter-routing-key": dlq } : undefined,
         });
         ch.prefetch(1);

         ch.on("close", () => scheduleReconnect(`Koneksi channel queue "${queue}" terputus`));
         ch.on("error", () => scheduleReconnect(`Terjadi error pada channel queue "${queue}"`));

         await ch.consume(queue, async (msg: amqplib.ConsumeMessage | null) => {
            if (!msg) return;

            try {
               await onMessage(msg, ch);
            } catch (err) {
               console.error(`[Worker] Error tidak terduga saat memproses pesan dari "${queue}":`, err);
            }
         });

         started = true;

         console.log(`[Worker] Menunggu pesan di queue "${queue}"...`);
      } catch (err) {
         console.error(`[Worker] Gagal menyiapkan consumer "${queue}":`, err);
         scheduleReconnect(`Consumer "${queue}" gagal disiapkan`);
      }
   };

   await setup();
};

export const publishToQueue = async <T>(queue: string, data: T, options: amqplib.Options.Publish = {}): Promise<boolean> => {
   const ch = await getRabbitMQChannel();
   return ch.sendToQueue(queue, Buffer.from(JSON.stringify(data)), { persistent: true, ...options });
};
