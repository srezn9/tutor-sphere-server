const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion } = require("mongodb");
require('dotenv').config();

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

    const tutorsCollection =client.db('tutorDB').collection('tutors');

    console.log("Before defining /tutors route");

    //   tutors api
    app.get('/tutors', async (req, res)=>{
         console.log("GET /tutors hit");
        const cursor = tutorsCollection.find();
        const result = await cursor.toArray();
        res.send(result);
    });
    app.post('/tutors', async (req, res)=>{
      const newTutor = req.body;
      console.log(newTutor);
      const result = await tutorsCollection.insertOne(newTutor);
      res.send(result);

    })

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
