import { Router, Request, Response } from "express";
import { supabase } from "../config/supabase.js";

import {
  authenticateUser,
  AuthenticatedRequest
} from "../middleware/auth.js";

import {
  createPropertySchema,
  updatePropertySchema
} from "../schemas/property.schema.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Properties
 *     description: Property management operations
 */

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Retrieve all available properties
 *     tags: [Properties]
 *     responses:
 *       200:
 *         description: Properties retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/", async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: "Properties retrieved successfully.",
      data
    });
  } catch (error) {
    console.error("Fetch properties error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve properties."
    });
  }
});

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Retrieve a specific property
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property retrieved successfully
 *       404:
 *         description: Property not found
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("id", req.params.id)
      .eq("status", "available")
      .single();

    if (error || !data) {
      res.status(404).json({
        success: false,
        message: "Property not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Property retrieved successfully.",
      data
    });
  } catch (error) {
    console.error("Fetch property error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve property."
    });
  }
});

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create a new property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - price
 *               - location
 *               - propertyType
 *             properties:
 *               title:
 *                 type: string
 *                 example: Luxury Three Bedroom Apartment
 *               description:
 *                 type: string
 *                 example: A spacious modern apartment with excellent facilities.
 *               price:
 *                 type: number
 *                 example: 2500000
 *               location:
 *                 type: string
 *                 example: Lekki, Lagos
 *               propertyType:
 *                 type: string
 *                 example: Apartment
 *               imageUrl:
 *                 type: string
 *                 example: https://example.com/property.jpg
 *               status:
 *                 type: string
 *                 enum: [available, unavailable]
 *     responses:
 *       201:
 *         description: Property created successfully
 *       400:
 *         description: Invalid property information
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 */
router.post(
  "/",
  authenticateUser,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const validation = createPropertySchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid property information.",
          errors: validation.error.flatten()
        });
        return;
      }

      if (!req.user || !req.userSupabase) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const property = validation.data;

      const { data, error } = await req.userSupabase
        .from("properties")
        .insert({
          owner_id: req.user.id,
          title: property.title,
          description: property.description,
          price: property.price,
          location: property.location,
          property_type: property.propertyType,
          image_url: property.imageUrl || null,
          status: property.status || "available"
        })
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: "Property created successfully.",
        data
      });
    } catch (error) {
      console.error("Create property error:", error);

      res.status(403).json({
        success: false,
        message: "Unable to create property. Check your account permissions."
      });
    }
  }
);

/**
 * @swagger
 * /api/properties/{id}:
 *   patch:
 *     summary: Update an existing property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Property ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               propertyType:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [available, unavailable]
 *     responses:
 *       200:
 *         description: Property updated successfully
 *       400:
 *         description: Invalid property information
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Property not found or permission denied
 */
router.patch(
  "/:id",
  authenticateUser,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const validation = updatePropertySchema.safeParse(req.body);

      if (!validation.success || Object.keys(req.body).length === 0) {
        res.status(400).json({
          success: false,
          message: "Please provide valid property information to update.",
          errors: validation.success
            ? undefined
            : validation.error.flatten()
        });
        return;
      }

      if (!req.userSupabase || !req.user) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const property = validation.data;

      const updates = {
        ...(property.title !== undefined && { title: property.title }),
        ...(property.description !== undefined && {
          description: property.description
        }),
        ...(property.price !== undefined && { price: property.price }),
        ...(property.location !== undefined && {
          location: property.location
        }),
        ...(property.propertyType !== undefined && {
          property_type: property.propertyType
        }),
        ...(property.imageUrl !== undefined && {
          image_url: property.imageUrl || null
        }),
        ...(property.status !== undefined && {
          status: property.status
        }),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await req.userSupabase
        .from("properties")
        .update(updates)
        .eq("id", req.params.id)
        .eq("owner_id", req.user.id)
        .select()
        .single();

      if (error || !data) {
        res.status(404).json({
          success: false,
          message: "Property not found or you do not have permission to update it."
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Property updated successfully.",
        data
      });
    } catch (error) {
      console.error("Update property error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to update property."
      });
    }
  }
);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete an existing property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Property not found or permission denied
 */
router.delete(
  "/:id",
  authenticateUser,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.userSupabase || !req.user) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const { data, error } = await req.userSupabase
        .from("properties")
        .delete()
        .eq("id", req.params.id)
        .eq("owner_id", req.user.id)
        .select()
        .single();

      if (error || !data) {
        res.status(404).json({
          success: false,
          message: "Property not found or you do not have permission to delete it."
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Property deleted successfully."
      });
    } catch (error) {
      console.error("Delete property error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to delete property."
      });
    }
  }
);

export default router;