const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.2mzifpv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db = client.db("tutorDB");
    const tutorsCollection = db.collection("tutors");

    console.log("Before defining /tutors route");

    //   tutors api
    // app.get("/tutors", async (req, res) => {
    //   console.log("GET /tutors hit");
    //   const cursor = tutorsCollection.find();
    //   const result = await cursor.toArray();
    //   res.send(result);
    // });
    app.post("/tutors", async (req, res) => {
      const newTutor = req.body;
      console.log(newTutor);
      const result = await tutorsCollection.insertOne(newTutor);
      res.send(result);
    });

    // tutor details

    app.get("/tutors/:id", async (req, res) => {
      const { id } = req.params;
      const tutor = await db
        .collection("tutors")
        .findOne({ _id: new ObjectId(id) });
      res.send(tutor);
    });

    // Review increment endpoint
    app.patch("/tutors/:id/review", async (req, res) => {
      const { id } = req.params;

      try {
        const result = await db
          .collection("tutors")
          .updateOne({ _id: new ObjectId(id) }, { $inc: { review: 1 } });

        if (result.modifiedCount > 0) {
          res.send({ success: true, message: "Review count increased." });
        } else {
          res.status(404).send({ success: false, message: "Tutor not found." });
        }
      } catch (error) {
        res.status(500).send({ success: false, message: error.message });
      }
    });

    // my tutorials
    app.get("/tutors", async (req, res) => {
      const email = req.query.email;
      const query = email ? { email } : {};
      const result = await tutorsCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/bookings", async (req, res) => {
      const { email } = req.query;
      if (!email) return res.send([]); 

      const bookings = await db
        .collection("bookings")
        .find({ email: email })
        .toArray();

      res.send(bookings);
    });

    app.post("/bookings", async (req, res) => {
      const booking = req.body;
      const result = await db.collection("bookings").insertOne(booking);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("TutorSphere is getting ready!");
});

app.listen(port, () => {
  console.log(`TutorSphere server is running on port ${port}`);
});
