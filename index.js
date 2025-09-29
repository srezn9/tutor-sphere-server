require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

<<<<<<< HEAD
// middleware
=======

// middlewaree
>>>>>>> 1c9fc72c6791ad8a82b5c4a5ad3a8a9ca22d4e42
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.2mzifpv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: false,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const db = client.db("tutorDB");
    const tutorsCollection = db.collection("tutors");
    const favoritesCollection = db.collection("favorites");

    app.post("/tutors", async (req, res) => {
      const newTutor = req.body;
      // console.log(newTutor);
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

    // review increment endpoint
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
      const { email, language } = req.query;

      const query = {};
      if (email) query.email = email;
      if (language) query.language = { $regex: language, $options: "i" };

      const result = await tutorsCollection.find(query).toArray();
      res.send(result);
    });

    // update and delete operation
    app.patch("/tutors/:id", async (req, res) => {
      const { id } = req.params;
      const updatedFields = req.body;
      const result = await tutorsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedFields }
      );
      res.send(result);
    });

    app.delete("/tutors/:id", async (req, res) => {
      const { id } = req.params;
      const result = await tutorsCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // booking

    app.get("/bookings", async (req, res) => {
      const { email } = req.query;
      if (!email) return res.send([]);

      const bookings = await db
        .collection("bookings")
        .find({ email: email })
        .toArray();

      // each booking with actual tutor data
      const tutorsCollection = db.collection("tutors");

      const enrichedBookings = await Promise.all(
        bookings.map(async (booking) => {
          const tutor = await tutorsCollection.findOne({
            _id: new ObjectId(booking.tutorId),
          });

          if (!tutor) return null;

          return {
            ...booking,
            name: tutor.name,
            image: tutor.image,
            language: tutor.language,
            price: tutor.price,
            review: tutor.review || 0,
          };
        })
      );

      // remove nulls (if tutor wasn't found)
      const filtered = enrichedBookings.filter(Boolean);
      res.send(filtered);
    });

    app.post("/bookings", async (req, res) => {
      const booking = req.body;
      const result = await db.collection("bookings").insertOne(booking);
      res.send(result);
    });

    // add favorites

    // Save tutor as favorite
    app.post("/favorites", async (req, res) => {
      const { userEmail, tutorId } = req.body;

      if (!userEmail || !tutorId) {
        return res
          .status(400)
          .send({ message: "Missing userEmail or tutorId" });
      }

      // Check if tutor already saved
      const existing = await favoritesCollection.findOne({
        userEmail,
        tutorId,
      });
      if (existing) {
        return res.send({ success: false, message: "Tutor already saved." });
      }

      const favorite = {
        userEmail,
        tutorId,
        createdAt: new Date(),
      };

      const result = await favoritesCollection.insertOne(favorite);
      res.send({ success: true, message: "Tutor saved!", result });
    });

    // Get all favorite tutors for a user
    app.get("/favorites", async (req, res) => {
      const { email } = req.query;
      if (!email) return res.send([]);

      const favorites = await favoritesCollection
        .find({ userEmail: email })
        .toArray();

      // fetch tutor details for each saved tutor
      const tutorIds = favorites.map((fav) => new ObjectId(fav.tutorId));
      const tutors = await db
        .collection("tutors")
        .find({ _id: { $in: tutorIds } })
        .toArray();

      res.send(tutors);
    });

    // Remove tutor from favorites (unsave)
    app.delete("/favorites", async (req, res) => {
      const { userEmail, tutorId } = req.body;

      if (!userEmail || !tutorId) {
        return res
          .status(400)
          .send({ message: "Missing userEmail or tutorId" });
      }

      const result = await favoritesCollection.deleteOne({
        userEmail,
        tutorId,
      });
      res.send({ success: true, message: "Tutor unsaved.", result });
    });

    // stat users

    app.post("/users", async (req, res) => {
      const user = req.body;
      const existing = await db
        .collection("users")
        .findOne({ email: user.email });

      if (existing) {
        return res.send({ message: "User already exists" });
      }

      const result = await db.collection("users").insertOne(user);
      res.send({ message: "User created", result });
    });

    app.get("/stats", async (req, res) => {
      try {
        const tutorCount = await db
          .collection("tutors")
          .estimatedDocumentCount();

        const reviewCountAgg = await db
          .collection("tutors")
          .aggregate([{ $group: { _id: null, total: { $sum: "$review" } } }])
          .toArray();
        const reviewCount = reviewCountAgg[0]?.total || 0;

        const languageCount = await db
          .collection("tutors")
          .distinct("language");

        const userCount = await db.collection("users").estimatedDocumentCount();

        res.send({
          tutors: tutorCount,
          reviews: reviewCount,
          languages: languageCount.length,
          users: userCount,
        });
      } catch (error) {
        // console.error("Error in /stats:", error.message);
        res.status(500).send({ error: error.message });
      }
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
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
