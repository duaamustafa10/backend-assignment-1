
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);

const dataSources = [
  {
    collectionName: "posts",
    apiUrl: "https://dummyjson.com/posts"
  },
  {
    collectionName: "products",
    apiUrl: "https://dummyjson.com/products"
  },
  {
    collectionName: "users",
    apiUrl: "https://dummyjson.com/users"
  },
  {
    collectionName: "recipes",
    apiUrl: "https://dummyjson.com/recipes"
  }
];

const importData = async () => {
  try {
    await client.connect();

    console.log("MongoDB Connected Successfully!");

    const db = client.db(process.env.DB_NAME);

    for (const source of dataSources) {
      console.log(`Importing ${source.collectionName}...`);

      const response = await fetch(source.apiUrl);

      if (!response.ok) {
        throw new Error(
          `Failed to fetch ${source.collectionName}`
        );
      }

      const result = await response.json();

      const documents = result[source.collectionName];

      if (!Array.isArray(documents)) {
        throw new Error(
          `Invalid data for ${source.collectionName}`
        );
      }

      const collection = db.collection(
        source.collectionName
      );

      // Clear old imported data
      await collection.deleteMany({});

      // Insert fresh data
      if (documents.length > 0) {
        await collection.insertMany(documents);
      }

      console.log(
        `${source.collectionName}: ${documents.length} documents imported`
      );
    }

    console.log("All data imported successfully!");

  } catch (error) {
    console.error("Data Import Failed:", error.message);

  } finally {
    await client.close();
  }
};

importData();
