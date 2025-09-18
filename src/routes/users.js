const express = require('express');
const userSchema = require('@/models/user');
const router = express.Router();



/**
 * @openapi
 * components:
 *   schemas:
 *     UserInput:
 *       type: object
 *       required:
 *         - name
 *         - age
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           description: The name of the user
 *         age:
 *           type: integer
 *           format: int32
 *           description: The age of the user
 *         email:
 *           type: string
 *           format: email
 *           description: The email of the user
 *         password:
 *           type: string
 *           description: The password of the user
 *       example:
 *         name: John Doe
 *         age: 30
 *         email: john.doe@example.com
 *         password: securepassword
 *
 *     User:
 *       allOf:
 *         - $ref: '#/components/schemas/UserInput'
 *         - type: object
 *           properties:
 *             _id:
 *               type: string
 *               description: Mongo ObjectId
 *             createdAt:
 *               type: string
 *               format: date-time
 *             updatedAt:
 *               type: string
 *               format: date-time
 *
 *     UserUpdate:
 *       type: object
 *       description: Campos a actualizar (todos opcionales)
 *       properties:
 *         name:
 *           type: string
 *         age:
 *           type: integer
 *           format: int32
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *
 *     UpdateResult:
 *       type: object
 *       properties:
 *         acknowledged:
 *           type: boolean
 *           example: true
 *         matchedCount:
 *           type: integer
 *           example: 1
 *         modifiedCount:
 *           type: integer
 *           example: 1
 *         upsertedCount:
 *           type: integer
 *           example: 0
 *         upsertedId:
 *           nullable: true
 *           example: null
 *
 *     DeleteResult:
 *       type: object
 *       properties:
 *         acknowledged:
 *           type: boolean
 *           example: true
 *         deletedCount:
 *           type: integer
 *           example: 1
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: User not found
 */




/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *     responses:
 *       201:
 *         description: The user was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request
 */

//crear un usuario
router.post('/users', async (req, res) => {
  const user = userSchema(req.body);
  console.log("Content-Type:", req.headers["content-type"]);
  console.log("Body recibido:", req.body);
  user
    .save()
    .then((result) => { res.status(201).json(result); })
    .catch((err) => { res.status(400).json({ message: err.message }); });
});



/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


router.get('/users', (req, res) => {
  userSchema
    .find()
    .then((data) => { res.json(data); })
    .catch((err) => { res.status(500).json({ message: err.message }); });
});

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Get a user by id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Mongo ObjectId (24 hex chars)
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


/**
 * @openapi
 * /api/users/filter:
 *   get:
 *     summary: Get users filtered by name and/or age greater than a value
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Case-insensitive substring to match the user's name.
 *         example: diego
 *       - in: query
 *         name: age
 *         schema:
 *           type: integer
 *           format: int32
 *         description: Return users whose age is strictly greater than this value.
 *         example: 40
 *     responses:
 *       200:
 *         description: List of users that match the filters
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request (e.g., age is not a number)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/users/filter', async (req, res) => {
  try {
    const { name, age } = req.query;

    const query = {};
    if (name) {
      query.name = new RegExp(String(name), 'i'); // búsqueda parcial, case-insensitive
    }
    if (age !== undefined) {
      const n = Number(age);
      if (!Number.isFinite(n)) {
        return res.status(400).json({ message: 'age must be a number' });
      }
      query.age = { $gt: n }; // estrictamente mayor que
    }

    const users = await userSchema.find(query).select('-password -__v');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get('/users/:id', (req, res) => {
  const { id } = req.params;
  userSchema
    .findById(id)
    .then((data) => { data ? res.json(data) : res.status(404).json({ message: 'User not found' }); })
    .catch((err) => { res.status(500).json({ message: err.message }); });
});


/**
 * @openapi
 * /api/users/{id}:
 *   put:
 *     summary: Update a user by id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Mongo ObjectId (24 hex chars)
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdate'
 *     responses:
 *       200:
 *         description: Update result (from updateOne)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateResult'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


router.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, age, email, password } = req.body;
  userSchema
    .updateOne({ _id: id }, { $set: { name, age, email, password } })
    .then((data) => { res.json(data); })
    .catch((err) => { res.status(500).json({ message: err.message }); });
});

/**
 * @openapi
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user by id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Mongo ObjectId (24 hex chars)
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *     responses:
 *       200:
 *         description: Delete result (from deleteOne)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeleteResult'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */


router.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  userSchema
    .deleteOne({ _id: id })
    .then((data) => { res.json(data); })
    .catch((err) => { res.status(500).json({ message: err.message }); });
});




module.exports = router;
