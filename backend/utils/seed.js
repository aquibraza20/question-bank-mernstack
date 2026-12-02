const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Department = require('../models/Department');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const QuestionPaper = require('../models/QuestionPaper');

const seedDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/question_bank';
    await mongoose.connect(MONGO_URI);
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await Subject.deleteMany({});
    await Topic.deleteMany({});
    await Question.deleteMany({});
    await QuestionPaper.deleteMany({});
    console.log('Cleared existing database collections.');

    // 1. Create Departments
    const cseDept = await Department.create({ name: 'Computer Science & Engineering', code: 'CSE' });
    const aimlDept = await Department.create({ name: 'Artificial Intelligence & Machine Learning', code: 'AIML' });
    const ecDept = await Department.create({ name: 'Electronics & Communication', code: 'ECE' });

    // 2. Create Users
    const hashedPassword = await bcrypt.hash('password123', 10);
    const adminUser = await User.create({
      name: 'Anand Singh',
      email: 'admin@qbms.com',
      password: 'password123', // hooks will trigger pre-save hashing
      role: 'admin',
      department: cseDept._id,
      designation: 'Department Head / Admin'
    });

    const facultyUser = await User.create({
      name: 'Rohit Verma',
      email: 'faculty@qbms.com',
      password: 'password123',
      role: 'faculty',
      department: cseDept._id,
      designation: 'Assistant Professor'
    });

    const hodUser = await User.create({
      name: 'Neha Sharma',
      email: 'hod@qbms.com',
      password: 'password123',
      role: 'hod',
      department: cseDept._id,
      designation: 'HOD Computer Science'
    });

    const examcellUser = await User.create({
      name: 'Suresh Kumar',
      email: 'examcell@qbms.com',
      password: 'password123',
      role: 'examcell',
      department: cseDept._id,
      designation: 'Exam Cell Superintendent'
    });

    console.log('Created Users.');

    // 3. Create Subjects
    const mernSubject = await Subject.create({
      name: 'MERN Stack Development',
      code: 'CSE301',
      semester: 'Semester 5',
      department: cseDept._id,
      credits: 4
    });

    const dsSubject = await Subject.create({
      name: 'Data Structures & Algorithms',
      code: 'CSE201',
      semester: 'Semester 3',
      department: cseDept._id,
      credits: 4
    });

    const dbmsSubject = await Subject.create({
      name: 'Database Management Systems',
      code: 'CSE202',
      semester: 'Semester 4',
      department: cseDept._id,
      credits: 3
    });

    console.log('Created Subjects.');

    // 4. Create Topics under MERN
    const reactTopic = await Topic.create({ name: 'React.js & State Management', subject: mernSubject._id });
    const nodeTopic = await Topic.create({ name: 'Node.js & Express Framework', subject: mernSubject._id });
    const mongoTopic = await Topic.create({ name: 'MongoDB & Mongoose ODM', subject: mernSubject._id });

    // Topics under DS
    const treeTopic = await Topic.create({ name: 'Trees & Binary Search Trees', subject: dsSubject._id });
    const graphTopic = await Topic.create({ name: 'Graph Theory & Traversals', subject: dsSubject._id });

    // Topics under DBMS
    const sqlTopic = await Topic.create({ name: 'SQL Queries & Joins', subject: dbmsSubject._id });
    const normTopic = await Topic.create({ name: 'Schema Normalization', subject: dbmsSubject._id });

    console.log('Created Topics.');

    // Helper function to bulk create questions easily
    const questionsToInsert = [
      // ====== MERN STACK - MCQs (2 Marks) ======
      {
        title: 'Which hook is used to handle side-effects in React functional components?',
        marks: 2,
        difficulty: 'easy',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'remember',
        type: 'mcq',
        options: ['useState', 'useContext', 'useEffect', 'useReducer'],
        correctAnswer: 'useEffect',
        explanation: 'useEffect Hook lets you perform side effects in function components.'
      },
      {
        title: 'What does virtual DOM stand for in React?',
        marks: 2,
        difficulty: 'easy',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'remember',
        type: 'mcq',
        options: ['Virtual Document Object Model', 'Visual Document Object Model', 'Verified Document Object Model', 'Valued Document Object Model'],
        correctAnswer: 'Virtual Document Object Model',
        explanation: 'Virtual DOM is a lightweight replica of the real DOM kept in memory.'
      },
      {
        title: 'In Node.js, which module is used to create an HTTP server?',
        marks: 2,
        difficulty: 'easy',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'remember',
        type: 'mcq',
        options: ['url', 'http', 'path', 'fs'],
        correctAnswer: 'http',
        explanation: 'The built-in HTTP module allows Node.js to transfer data over the Hyper Text Transfer Protocol.'
      },
      {
        title: 'What is Express.js?',
        marks: 2,
        difficulty: 'easy',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'remember',
        type: 'mcq',
        options: ['A database engine', 'A styling framework', 'A minimal web application framework for Node.js', 'A package manager'],
        correctAnswer: 'A minimal web application framework for Node.js',
        explanation: 'Express.js is a fast, unopinionated, minimalist web framework for Node.js.'
      },
      {
        title: 'How do you define a schema in Mongoose?',
        marks: 2,
        difficulty: 'medium',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'mcq',
        options: ['new Schema()', 'new MongooseSchema()', 'new mongoose.Schema()', 'new Mongo.Schema()'],
        correctAnswer: 'new mongoose.Schema()',
        explanation: 'Everything in Mongoose starts with a Schema. Each schema maps to a MongoDB collection.'
      },
      {
        title: 'Which of the following is true about MongoDB?',
        marks: 2,
        difficulty: 'medium',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'mcq',
        options: ['It is a relational database', 'It uses tables and rows', 'It is a document-oriented NoSQL database', 'It does not support indexing'],
        correctAnswer: 'It is a document-oriented NoSQL database',
        explanation: 'MongoDB is a document database designed for ease of development and scaling.'
      },
      {
        title: 'What is the purpose of CORS middleware in Express?',
        marks: 2,
        difficulty: 'medium',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'mcq',
        options: ['Compress responses', 'Enable Cross-Origin Resource Sharing', 'Connect to database', 'Compile JSX code'],
        correctAnswer: 'Enable Cross-Origin Resource Sharing',
        explanation: 'CORS is a browser-security mechanism that regulates cross-origin HTTP requests.'
      },
      {
        title: 'Which React hook returns a memoized version of a callback function?',
        marks: 2,
        difficulty: 'hard',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'analyze',
        type: 'mcq',
        options: ['useMemo', 'useCallback', 'useRef', 'useContext'],
        correctAnswer: 'useCallback',
        explanation: 'useCallback returns a memoized callback function to prevent unnecessary child re-renders.'
      },
      {
        title: 'How can you run multiple Node.js processes on a single port to leverage multi-core CPUs?',
        marks: 2,
        difficulty: 'hard',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'apply',
        type: 'mcq',
        options: ['Using cluster module', 'Using event emitter', 'Using process.fork() directly', 'Using multiple listen() triggers'],
        correctAnswer: 'Using cluster module',
        explanation: 'The cluster module allows easy creation of child processes that share server ports.'
      },
      {
        title: 'What is a replica set in MongoDB?',
        marks: 2,
        difficulty: 'hard',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'analyze',
        type: 'mcq',
        options: ['A backup copies directory', 'A cluster of MongoDB servers maintaining the same data set', 'A group of indexes', 'A tool for schema validations'],
        correctAnswer: 'A cluster of MongoDB servers maintaining the same data set',
        explanation: 'A replica set provides redundancy and high availability across servers.'
      },
      {
        title: 'Which command is used to install package dependencies in a Node project?',
        marks: 2,
        difficulty: 'easy',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'remember',
        type: 'mcq',
        options: ['npm get', 'npm install', 'npm init', 'npm require'],
        correctAnswer: 'npm install',
        explanation: 'npm install downloads the packages listed in your package.json.'
      },
      {
        title: 'What is the virtual DOM reconciler algorithm in React called?',
        marks: 2,
        difficulty: 'medium',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'mcq',
        options: ['React Fiber', 'React Virtualizer', 'React DiffEngine', 'React Engine'],
        correctAnswer: 'React Fiber',
        explanation: 'React Fiber is the reconciliation engine responsible for virtual DOM updates.'
      },

      // ====== MERN STACK - Short Answer (5 Marks) ======
      {
        title: 'Explain the difference between useEffect and useLayoutEffect in React.',
        marks: 5,
        difficulty: 'medium',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'short',
        correctAnswer: 'useEffect fires asynchronously after layout paint. useLayoutEffect fires synchronously before layout paint.',
        explanation: 'Use useEffect for standard side-effects and useLayoutEffect if you need to calculate DOM elements size/position before page painting.'
      },
      {
        title: 'What is middleware in Express.js? Explain with a simple example.',
        marks: 5,
        difficulty: 'easy',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'short',
        correctAnswer: 'Middleware functions have access to req, res, and next in the request-response cycle.',
        explanation: 'Example: Logging request URLs, authenticating headers, parsing body parameters.'
      },
      {
        title: 'Describe the main components of a MongoDB connection string and how Mongoose connects to it.',
        marks: 5,
        difficulty: 'easy',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'understand',
        type: 'short',
        correctAnswer: 'mongodb://[username:password@]host[:port]/database. Mongoose uses mongoose.connect() to establish it.',
        explanation: 'Provides options like write concern, replica set names, and SSL configurations.'
      },
      {
        title: 'Explain how Redux Toolkit simplifies global state management compared to Vanilla Redux.',
        marks: 5,
        difficulty: 'medium',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'analyze',
        type: 'short',
        correctAnswer: 'Redux Toolkit provides configureStore, createSlice, and automatically implements Immer for immutable state updates.',
        explanation: 'Reduces standard boilerplate, sets up DevTools, and embeds Redux Thunk by default.'
      },
      {
        title: 'What are JWTs (JSON Web Tokens) and how are they used in authenticating Express APIs?',
        marks: 5,
        difficulty: 'medium',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'apply',
        type: 'short',
        correctAnswer: 'JWT has header, payload, signature. Saved in Authorization headers as Bearer token to authorize users.',
        explanation: 'Stateless session authentication where server validates token using secret signature.'
      },
      {
        title: 'Explain indexing in MongoDB and how it optimizes query execution times.',
        marks: 5,
        difficulty: 'hard',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'apply',
        type: 'short',
        correctAnswer: 'Indexes store a small portion of the collection\'s data set in an easy-to-traverse B-Tree structure to avoid full collection scans.',
        explanation: 'Configured via schema.index() or db.collection.createIndex() to map fields.'
      },

      // ====== MERN STACK - Long Answer (15 Marks) ======
      {
        title: 'Design a complete architecture for a Secure Role-Based authentication system in Express.js. Discuss schema design, token generation, route protection, and security headers.',
        marks: 15,
        difficulty: 'hard',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'create',
        type: 'long',
        correctAnswer: 'Comprehensive solution including User schema, bcrypt passwords, jwt tokens, authMiddleware, and helmet configuration.',
        explanation: 'Ensure password encryption, token expiration, HTTP-only cookies/headers, and modular check middleware.'
      },
      {
        title: 'Analyze the process of React reconciliation and the Diffing Algorithm. Detail how React determines which parts of the real DOM to update when state changes.',
        marks: 15,
        difficulty: 'medium',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'analyze',
        type: 'long',
        correctAnswer: 'O(n) heuristic diffing algorithm based on elements type matching, keys, and recursive component renders.',
        explanation: 'Explains component keys, component type adjustments, tree structural comparisons, and paint batched queue.'
      },
      {
        title: 'Evaluate relational vs. non-relational database designs. Present a complete database schema for an e-commerce platform using Mongoose, addressing references, subdocuments, and optimization strategies.',
        marks: 15,
        difficulty: 'hard',
        topic: mongoTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'evaluate',
        type: 'long',
        correctAnswer: 'Comparison of normalization vs. embedding documents. Mongoose implementation for users, products, orders collections.',
        explanation: 'Discuss trade-offs of embedding addresses inside orders vs. keeping references, indexes, and queries.'
      },

      // ====== MERN STACK - Case Study / Programming (20 Marks) ======
      {
        title: 'Case Study: Build a Custom React Hook `useFetch` that supports fetching JSON data, state management (data, error, loading), aborting requests on unmount, and caching previous calls.',
        marks: 20,
        difficulty: 'hard',
        topic: reactTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'create',
        type: 'case_study',
        correctAnswer: 'Detailed implementation using useState, useEffect, AbortController, and a global cache object.',
        explanation: 'Provides dynamic custom hook structure handles race conditions, unmount cleanups, and request caching.'
      },
      {
        title: 'Programming Question: Write an Express.js API router that handles product inventory updates. Implements validation checking, transaction locks (for concurrent updates), and database rollback on errors.',
        marks: 20,
        difficulty: 'hard',
        topic: nodeTopic._id,
        subject: mernSubject._id,
        bloomTaxonomy: 'create',
        type: 'programming',
        correctAnswer: 'Complete Express API endpoint using mongoose sessions to handle atomic multi-document writes.',
        explanation: 'Shows transaction implementation with session.startTransaction(), commitTransaction(), and abortTransaction() fallback.'
      }
    ];

    // Seed questions and mark them as approved
    const preparedQuestions = questionsToInsert.map((q) => ({
      ...q,
      status: 'approved',
      createdBy: adminUser._id,
      approvedBy: adminUser._id
    }));

    await Question.insertMany(preparedQuestions);
    console.log('Seeded Question Bank.');

    console.log('Database seeded successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
};

seedDB();
