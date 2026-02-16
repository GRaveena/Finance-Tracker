import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";

import { hashPassword } from "./auth";

async function seedData() {
  const existingUser = await storage.getUserByUsername("demo");
  if (!existingUser) {
    const password = await hashPassword("password");
    const user = await storage.createUser({
      username: "demo",
      password,
    });
    
    // Create some transactions
    const today = new Date();
    await storage.createTransaction({
      userId: user.id,
      amount: 5000,
      type: "income",
      category: "Salary",
      date: new Date(today.getFullYear(), today.getMonth(), 1),
      description: "Monthly Salary",
    });
    
    await storage.createTransaction({
      userId: user.id,
      amount: 120,
      type: "expense",
      category: "Utilities",
      date: new Date(today.getFullYear(), today.getMonth(), 5),
      description: "Electric Bill",
    });
    
    await storage.createTransaction({
      userId: user.id,
      amount: 50,
      type: "expense",
      category: "Food",
      date: new Date(today.getFullYear(), today.getMonth(), 10),
      description: "Grocery shopping",
    });
    
    console.log("Seeded demo user and transactions");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  setupAuth(app);
  
  // Seed data on startup
  seedData().catch(console.error);

  app.get(api.transactions.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const transactions = await storage.getTransactions(req.user.id);
    res.json(transactions);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = api.transactions.create.input.parse(req.body);
      const transaction = await storage.createTransaction({
        ...input,
        userId: req.user.id,
      });
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.transactions.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const transaction = await storage.getTransaction(Number(req.params.id));
    
    if (!transaction || transaction.userId !== req.user.id) {
      return res.sendStatus(404);
    }
    
    res.json(transaction);
  });

  app.put(api.transactions.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const transaction = await storage.getTransaction(Number(req.params.id));
    
    if (!transaction || transaction.userId !== req.user.id) {
      return res.sendStatus(404);
    }

    try {
      const input = api.transactions.update.input.parse(req.body);
      const updated = await storage.updateTransaction(transaction.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.transactions.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const transaction = await storage.getTransaction(Number(req.params.id));
    
    if (!transaction || transaction.userId !== req.user.id) {
      return res.sendStatus(404);
    }

    await storage.deleteTransaction(transaction.id);
    res.sendStatus(204);
  });

  return httpServer;
}
