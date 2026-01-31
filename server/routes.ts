import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { verifyToken, requireRole } from "./middleware/auth";
import { User, Team, Project, Task, Message } from "./models";
import Joi from "joi";

// Joi Schemas
const projectSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow(''),
  teamId: Joi.string().required()
});

const taskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  status: Joi.string().valid('todo', 'in-progress', 'done').default('todo'),
  projectId: Joi.string().required(),
  assignedTo: Joi.string().allow(null)
});

const messageSchema = Joi.object({
  content: Joi.string().required(),
  teamId: Joi.string().required()
});

export async function registerRoutes(httpServer: Server, app: Express) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("New client connected", socket.id);

    socket.on("join_team", (teamId) => {
      socket.join(teamId);
      console.log(`Socket ${socket.id} joined team ${teamId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected", socket.id);
    });
  });

  // Middleware
  app.use(verifyToken);

  // Teams
  app.get("/api/teams", async (req: any, res) => {
    try {
      // Find teams where user is a member or admin/manager?
      // Simple implementation: User belongs to one team linked in User model, or we search User.teamId
      // The schema had teamId on User. Let's assume 1:1 or N:1 for now based on schema.
      // Or we can query Team where adminId is user or...
      // Let's stick to the schema: User has teamId.
      let teams = [];
      if (req.user.teamId) {
        const team = await Team.findById(req.user.teamId);
        if (team) teams.push(team);
      } else {
        // Find teams where user is admin
        teams = await Team.find({ adminId: req.user._id });
      }
      res.json(teams);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.get("/api/teams/:id/members", async (req: any, res) => {
    try {
      // For now, simple implementation: find users with this teamId or admin?
      // Schema: User has teamId. 
      const members = await User.find({ teamId: req.params.id }).select("_id name email role");
      // Also include the admin if not in that list (though admin has teamId usually).
      res.json(members);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.post("/api/teams", async (req: any, res) => {
    try {
      const { name, description } = req.body;
      const team = await Team.create({
        name,
        description,
        adminId: req.user._id
      });

      // Update user's teamId if they don't have one
      if (!req.user.teamId) {
        req.user.teamId = team._id;
        req.user.role = 'ADMIN'; // Creator is admin
        await req.user.save();
      }
      res.status(201).json(team);
    } catch (err) {
      res.status(500).json({ message: "Failed to create team" });
    }
  });

  // Projects
  app.get("/api/projects", async (req: any, res) => {
    try {
      const { teamId } = req.query;
      if (!teamId) return res.status(400).json({ message: "Team ID required" });

      const projects = await Project.find({ teamId });
      res.json(projects);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.post("/api/projects", requireRole(['ADMIN', 'MANAGER']), async (req: any, res) => {
    try {
      const { error, value } = projectSchema.validate(req.body);
      if (error) return res.status(400).json({ message: error.details[0].message });

      const project = await Project.create(value);
      res.status(201).json(project);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.delete("/api/projects/:id", requireRole(['ADMIN']), async (req: any, res) => {
    try {
      await Project.findByIdAndDelete(req.params.id);
      // Delete related tasks?
      await Task.deleteMany({ projectId: req.params.id });
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  // Tasks
  app.get("/api/tasks", async (req: any, res) => {
    try {
      const { projectId } = req.query;
      if (!projectId) return res.status(400).json({ message: "Project ID required" });

      const tasks = await Task.find({ projectId }).populate('assignedTo', 'name email');
      res.json(tasks);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.post("/api/tasks", async (req: any, res) => {
    try {
      const { error, value } = taskSchema.validate(req.body);
      if (error) return res.status(400).json({ message: error.details[0].message });

      const task = await Task.create(value);
      io.to(req.user.teamId?.toString()).emit("task_created", task);
      res.status(201).json(task);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.put("/api/tasks/:id", async (req: any, res) => {
    try {
      // Validate partial update? or full.
      // allow updating status/assignee
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('assignedTo', 'name email');
      if (!task) return res.status(404).json({ message: "Task not found" });

      io.to(req.user.teamId?.toString()).emit("task_updated", task);
      res.json(task);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.delete("/api/tasks/:id", async (req: any, res) => {
    try {
      const task = await Task.findByIdAndDelete(req.params.id);
      if (task) {
        // Need project to find team? Or just emit to user's team?
        // Assuming user is in the team of the task
        io.to(req.user.teamId?.toString()).emit("task_deleted", req.params.id);
      }
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  // Messages
  app.get("/api/messages", async (req: any, res) => {
    try {
      const { teamId } = req.query;
      if (!teamId) return res.status(400).json({ message: "Team ID required" });

      const messages = await Message.find({ teamId }).sort({ timestamp: 1 }).limit(50).populate('senderId', 'name');
      res.json(messages);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  app.post("/api/messages", async (req: any, res) => {
    try {
      const { error, value } = messageSchema.validate(req.body);
      if (error) return res.status(400).json({ message: error.details[0].message });

      const message = await Message.create({
        ...value,
        senderId: req.user._id
      });

      const populatedMsg = await message.populate('senderId', 'name');
      io.to(value.teamId).emit("new_message", populatedMsg);
      res.status(201).json(populatedMsg);
    } catch (err) {
      res.status(500).json({ message: "Server Error" });
    }
  });

  // AI Assistant Endpoint (Mock for now or minimal integration)
  app.post("/api/assistant", async (req: any, res) => {
    try {
      const { prompt } = req.body;
      // Here we would call OpenAI or integrated AI
      // For now, simple response
      const response = `I received your request: "${prompt}". I can help manage your tasks. Try asking me "Create a task to review code".`;

      // Basic intent parsing mock
      if (prompt.toLowerCase().includes("create task")) {
        // Logic to suggest task creation could go here
      }

      res.json({ response });
    } catch (err) {
      res.status(500).json({ message: "AI Error" });
    }
  });

  app.get("/api/auth/me", async (req: any, res) => {
    res.json(req.user);
  });

  return io;
}
