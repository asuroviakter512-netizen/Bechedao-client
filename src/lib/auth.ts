
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoURI = process.env.MONGODB_URI;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (!mongoURI) {
  throw new Error("MONGODB_URI is missing");
}

if (!authSecret) {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

const directMongoURI = mongoURI
  .replace("mongodb+srv://", "mongodb://")
  .replace(
    "studiospace.9f85bcj.mongodb.net",
    "ac-g0svklf-shard-00-00.9f85bcj.mongodb.net:27017,ac-g0svklf-shard-00-01.9f85bcj.mongodb.net:27017,ac-g0svklf-shard-00-02.9f85bcj.mongodb.net:27017"
  );

const separator = directMongoURI.includes("?") ? "&" : "?";

const client = new MongoClient(
  `${directMongoURI}${separator}authSource=admin&replicaSet=atlas-3rzx5y-shard-0&tls=true`
);

const db = client.db("bechedaw");

export const auth = betterAuth({
  appName: "Bechedaw",

  baseURL:
    process.env.BETTER_AUTH_URL ||
    "https://bechedao5.vercel.app",

  secret: authSecret,

  trustedOrigins: [
    "https://bechedao5.vercel.app",
    "https://bechedao5-q8vgkicwq-surovi.vercel.app",
    "https://bechedao5-3fzjk98a1-surovi.vercel.app",
    "https://bechedao5-1vy87vcrm-surovi.vercel.app",
    "http://localhost:3000",
  ],

  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: true,
      },
      isApproved: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "seller" ? "seller" : "buyer";

          return {
            data: {
              ...user,
              role,
              isApproved: role === "buyer",
            },
          };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          email: user.email,
          role: user.role,
          isApproved: user.isApproved,
        }),
      },
    }),
  ],
});
